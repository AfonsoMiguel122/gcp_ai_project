import { z } from 'zod'
import Stripe from 'stripe'
import { prisma } from '../prisma'
import { env } from '../config/env'
import { requireAuth } from '../plugins/auth'

const checkoutSchema = z.object({
  planCode: z.string().min(1)
})

const confirmSchema = z.object({
  sessionId: z.string().min(1)
})

function mapStripeStatus(status: Stripe.Subscription.Status): 'INACTIVE' | 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' {
  return status === 'active'
    ? 'ACTIVE'
    : status === 'trialing'
      ? 'TRIALING'
      : status === 'past_due'
        ? 'PAST_DUE'
        : status === 'canceled'
          ? 'CANCELED'
          : 'INACTIVE'
}

export async function billingRoutes(app: import('fastify').FastifyInstance) {
  app.post('/api/billing/checkout', async (req, reply) => {
    requireAuth(req)
    if (!env.STRIPE_SECRET_KEY) return reply.status(501).send({ error: 'STRIPE_NOT_CONFIGURED' })

    const body = checkoutSchema.parse(req.body)
    const plan = await prisma.plan.findUnique({ where: { code: body.planCode } })
    if (!plan || !plan.active || plan.deletedAt) return reply.status(404).send({ error: 'PLAN_NOT_FOUND' })
    if (!plan.stripePriceId) return reply.status(501).send({ error: 'PLAN_NO_STRIPE_PRICE_ID' })

    const user = await prisma.user.findUnique({ where: { id: req.auth!.sub } })
    if (!user || user.deletedAt) return reply.status(401).send({ error: 'UNAUTHORIZED' })

    const stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-12-18.acacia' as any })

    let sub = await prisma.subscription.findFirst({
      where: { userId: user.id, deletedAt: null },
      orderBy: { createdAt: 'desc' }
    })

    let stripeCustomerId = sub?.stripeCustomerId ?? null
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({ email: user.email })
      stripeCustomerId = customer.id
    }

    if (!sub) {
      sub = await prisma.subscription.create({
        data: { userId: user.id, planId: plan.id, stripeCustomerId, status: 'INACTIVE' }
      })
    }

    const successUrl = `${env.APP_ORIGIN}/app/billing/success?session_id={CHECKOUT_SESSION_ID}`
    const cancelUrl = `${env.APP_ORIGIN}/app/billing/cancel`

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: stripeCustomerId,
      line_items: [{ price: plan.stripePriceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      metadata: {
        userId: user.id,
        subscriptionId: sub.id,
        planId: plan.id
      }
    })

    return reply.send({ url: session.url })
  })

  app.post('/api/billing/confirm', async (req, reply) => {
    requireAuth(req)
    if (!env.STRIPE_SECRET_KEY) return reply.status(501).send({ error: 'STRIPE_NOT_CONFIGURED' })

    const body = confirmSchema.parse(req.body)
    const stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-12-18.acacia' as any })

    const session = await stripe.checkout.sessions.retrieve(body.sessionId, { expand: ['subscription', 'customer'] })
    const metaUserId = session.metadata?.userId
    if (!metaUserId || metaUserId !== req.auth!.sub) return reply.status(403).send({ error: 'FORBIDDEN' })

    const subscriptionId = session.metadata?.subscriptionId
    const stripeCustomerId = typeof session.customer === 'string' ? session.customer : session.customer?.id || null
    const stripeSubscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null
    if (!stripeCustomerId || !stripeSubscriptionId) return reply.status(409).send({ error: 'MISSING_STRIPE_SUBSCRIPTION' })

    const stripeSub =
      typeof session.subscription === 'string'
        ? await stripe.subscriptions.retrieve(stripeSubscriptionId)
        : (session.subscription as Stripe.Subscription)

    const mappedStatus = mapStripeStatus(stripeSub.status)
    const currentPeriodStart = stripeSub.current_period_start ? new Date(stripeSub.current_period_start * 1000) : null
    const currentPeriodEnd = stripeSub.current_period_end ? new Date(stripeSub.current_period_end * 1000) : null

    const priceId = stripeSub.items.data?.[0]?.price?.id
    const mappedPlan = priceId ? await prisma.plan.findFirst({ where: { stripePriceId: priceId, deletedAt: null } }) : null

    const subRow = subscriptionId
      ? await prisma.subscription.findUnique({ where: { id: subscriptionId } })
      : await prisma.subscription.findFirst({ where: { userId: req.auth!.sub, deletedAt: null }, orderBy: { createdAt: 'desc' } })
    if (!subRow || subRow.deletedAt) return reply.status(404).send({ error: 'SUBSCRIPTION_NOT_FOUND' })

    const updated = await prisma.subscription.update({
      where: { id: subRow.id },
      data: {
        stripeCustomerId,
        stripeSubscriptionId,
        status: mappedStatus as any,
        cancelAtPeriodEnd: Boolean(stripeSub.cancel_at_period_end),
        currentPeriodStart,
        currentPeriodEnd,
        planId: mappedPlan?.id || subRow.planId
      },
      include: { plan: true }
    })

    return reply.send({ subscription: updated })
  })

  app.post('/api/billing/sync', async (req, reply) => {
    requireAuth(req)
    if (!env.STRIPE_SECRET_KEY) return reply.status(501).send({ error: 'STRIPE_NOT_CONFIGURED' })

    const sub = await prisma.subscription.findFirst({ where: { userId: req.auth!.sub, deletedAt: null }, orderBy: { createdAt: 'desc' } })
    if (!sub?.stripeCustomerId) return reply.send({ subscription: null })

    const stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-12-18.acacia' as any })
    const list = await stripe.subscriptions.list({ customer: sub.stripeCustomerId, status: 'all', limit: 10 })
    const stripeSub = list.data.sort((a, b) => (b.created || 0) - (a.created || 0))[0]
    if (!stripeSub) return reply.send({ subscription: null })

    const mappedStatus = mapStripeStatus(stripeSub.status)
    const currentPeriodStart = stripeSub.current_period_start ? new Date(stripeSub.current_period_start * 1000) : null
    const currentPeriodEnd = stripeSub.current_period_end ? new Date(stripeSub.current_period_end * 1000) : null
    const priceId = stripeSub.items.data?.[0]?.price?.id
    const mappedPlan = priceId ? await prisma.plan.findFirst({ where: { stripePriceId: priceId, deletedAt: null } }) : null

    const updated = await prisma.subscription.update({
      where: { id: sub.id },
      data: {
        stripeSubscriptionId: stripeSub.id,
        status: mappedStatus as any,
        cancelAtPeriodEnd: Boolean(stripeSub.cancel_at_period_end),
        currentPeriodStart,
        currentPeriodEnd,
        planId: mappedPlan?.id || sub.planId
      },
      include: { plan: true }
    })

    return reply.send({ subscription: updated })
  })

  app.post('/api/billing/portal', async (req, reply) => {
    requireAuth(req)
    if (!env.STRIPE_SECRET_KEY) return reply.status(501).send({ error: 'STRIPE_NOT_CONFIGURED' })
    const user = await prisma.user.findUnique({ where: { id: req.auth!.sub } })
    if (!user || user.deletedAt) return reply.status(401).send({ error: 'UNAUTHORIZED' })
    const sub = await prisma.subscription.findFirst({ where: { userId: user.id, deletedAt: null } })
    if (!sub?.stripeCustomerId) return reply.status(409).send({ error: 'NO_STRIPE_CUSTOMER' })

    const stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-12-18.acacia' as any })
    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: env.STRIPE_PORTAL_RETURN_URL || `${env.APP_ORIGIN}/app/billing`
    })
    return reply.send({ url: session.url })
  })

  app.post('/api/billing/webhook', { config: { rawBody: true } } as any, async (req, reply) => {
    if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) return reply.status(501).send({ error: 'STRIPE_NOT_CONFIGURED' })
    const stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-12-18.acacia' as any })

    const sig = req.headers['stripe-signature']
    if (typeof sig !== 'string') return reply.status(400).send({ error: 'MISSING_SIGNATURE' })

    const raw = (req as any).rawBody as Buffer | undefined
    if (!raw) return reply.status(400).send({ error: 'MISSING_RAW_BODY' })

    let event: Stripe.Event
    try {
      event = stripe.webhooks.constructEvent(raw, sig, env.STRIPE_WEBHOOK_SECRET)
    } catch {
      return reply.status(400).send({ error: 'INVALID_SIGNATURE' })
    }

    const already = await prisma.adminLog.findFirst({ where: { stripeEventId: event.id } })
    if (already) return reply.send({ received: true, deduped: true })

    await prisma.adminLog.create({
      data: {
        type: 'BILLING',
        action: event.type,
        stripeEventId: event.id,
        metadataJson: JSON.stringify({ created: event.created })
      }
    })

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = session.metadata?.userId
      const subscriptionId = session.metadata?.subscriptionId
      const stripeCustomerId = typeof session.customer === 'string' ? session.customer : null
      const stripeSubscriptionId = typeof session.subscription === 'string' ? session.subscription : null
      if (userId && subscriptionId && stripeCustomerId && stripeSubscriptionId) {
        await prisma.subscription.update({
          where: { id: subscriptionId },
          data: { userId, stripeCustomerId, stripeSubscriptionId, status: 'ACTIVE' }
        })
      }
    }

    if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const sub = event.data.object as Stripe.Subscription
      const stripeSubscriptionId = sub.id
      const status = sub.status
      const mapped = mapStripeStatus(status)

      await prisma.subscription.updateMany({
        where: { stripeSubscriptionId },
        data: {
          status: mapped as any,
          cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
          currentPeriodStart: sub.current_period_start ? new Date(sub.current_period_start * 1000) : null,
          currentPeriodEnd: sub.current_period_end ? new Date(sub.current_period_end * 1000) : null
        }
      })
    }

    if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
      const inv = event.data.object as Stripe.Invoice
      const stripeInvoiceId = inv.id
      const stripeSubscriptionId = typeof inv.subscription === 'string' ? inv.subscription : null
      const stripeCustomerId = typeof inv.customer === 'string' ? inv.customer : null

      const subRow = await prisma.subscription.findFirst({
        where: {
          deletedAt: null,
          OR: [
            stripeSubscriptionId ? { stripeSubscriptionId } : undefined,
            stripeCustomerId ? { stripeCustomerId } : undefined
          ].filter(Boolean) as any
        }
      })

      if (subRow) {
        await prisma.invoice.upsert({
          where: { stripeInvoiceId },
          update: {
            userId: subRow.userId,
            subscriptionId: subRow.id,
            amountDueCents: typeof inv.amount_due === 'number' ? inv.amount_due : 0,
            amountPaidCents: typeof inv.amount_paid === 'number' ? inv.amount_paid : 0,
            currency: inv.currency || 'usd',
            status: inv.status || 'unknown',
            hostedInvoiceUrl: inv.hosted_invoice_url || null
          },
          create: {
            userId: subRow.userId,
            subscriptionId: subRow.id,
            stripeInvoiceId,
            amountDueCents: typeof inv.amount_due === 'number' ? inv.amount_due : 0,
            amountPaidCents: typeof inv.amount_paid === 'number' ? inv.amount_paid : 0,
            currency: inv.currency || 'usd',
            status: inv.status || 'unknown',
            hostedInvoiceUrl: inv.hosted_invoice_url || null
          }
        })
      }
    }

    if (event.type === 'payment_intent.succeeded' || event.type === 'payment_intent.payment_failed') {
      const pi = event.data.object as Stripe.PaymentIntent
      const stripePaymentIntentId = pi.id
      const stripeCustomerId = typeof pi.customer === 'string' ? pi.customer : null

      const subRow = stripeCustomerId
        ? await prisma.subscription.findFirst({ where: { stripeCustomerId, deletedAt: null }, orderBy: { createdAt: 'desc' } })
        : null

      if (subRow) {
        await prisma.payment.upsert({
          where: { stripePaymentIntentId },
          update: {
            userId: subRow.userId,
            subscriptionId: subRow.id,
            amountCents: typeof pi.amount === 'number' ? pi.amount : 0,
            currency: pi.currency || 'usd',
            status: pi.status || 'unknown'
          },
          create: {
            userId: subRow.userId,
            subscriptionId: subRow.id,
            stripePaymentIntentId,
            amountCents: typeof pi.amount === 'number' ? pi.amount : 0,
            currency: pi.currency || 'usd',
            status: pi.status || 'unknown'
          }
        })
      }
    }

    return reply.send({ received: true })
  })
}
