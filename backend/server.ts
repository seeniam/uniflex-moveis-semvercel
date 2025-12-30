import 'dotenv/config';
import express from 'express';
import cors from 'cors'; // ✅ (ADICIONADO) evita problemas de CORS entre frontend e backend
import { MercadoPagoConfig, Payment } from 'mercadopago';

/**
 * BACKEND UNIFLEX - MERCADO PAGO INTEGRATION
 * Este servidor deve rodar em um ambiente seguro (Node.js)
 */

const app = express();

/**
 * ✅ (AJUSTE IMPORTANTE)
 * Estes middlewares GARANTEM que o req.body venha preenchido
 * Sem isso, req.body === undefined
 */
app.use(cors()); // ← facilita testes locais (frontend ↔ backend)
app.use(express.json()); // ← ESSENCIAL para ler JSON
app.use(express.urlencoded({ extended: true })); // ← forms / compatibilidade

/**
 * 1. CONFIGURAÇÃO
 * Nunca deixe token hardcoded
 */
if (!process.env.MP_ACCESS_TOKEN) {
  throw new Error('MP_ACCESS_TOKEN não definido no .env');
}

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
  options: { timeout: 5000 }
});

const payment = new Payment(client);

/**
 * ETAPA 2, 3 e 4: CHECKOUT
 */
app.post('/api/checkout', async (req, res) => {
  try {
    /**
     * ✅ (SEGURANÇA)
     * Validação básica para evitar crash
     */
    if (!req.body) {
      return res.status(400).json({ error: 'Body não enviado' });
    }

    const body = req.body;

    if (!body || !body.items || !Array.isArray(body.items)) {
      return res.status(400).json({ error: 'Items inválidos' });
    }

    if (!body.payer || !body.payer.email || !body.payer.fullName || !body.payer.cpf) {
      return res.status(400).json({ error: 'Dados do pagador incompletos' });
    }

    const { items, payer, paymentMethod, cardToken, installments } = body;


    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Itens inválidos' });
    }

    if (!payer?.email || !payer?.cpf) {
      return res.status(400).json({ error: 'Dados do pagador incompletos' });
    }

    /**
     * 🔐 Regra de ouro:
     * valor NUNCA vem do frontend
     */
    const transactionAmount = items.reduce(
      (acc: number, item: any) => acc + item.price * item.quantity,
      0
    );

    const fullName = typeof payer.fullName === 'string' && payer.fullName.trim()
  ? payer.fullName.trim()
  : 'Cliente';

    // Divide nome e sobrenome com segurança
    const [firstName, ...lastNameParts] = fullName.split(' ');
    const lastName = lastNameParts.join(' ') || firstName;

    // Limpa CPF (remove pontos e traços)
    const cpf = typeof payer.cpf === 'string'
      ? payer.cpf.replace(/\D/g, '')
      : '00000000000';

    const paymentData: any = {
      body: {
        // Valor final SEMPRE calculado no backend
        transaction_amount: Number(transactionAmount.toFixed(2)),

        description: `Uniflex Móveis - Pedido #${Date.now()}`,

        // PIX ou Cartão
        payment_method_id: paymentMethod === 'pix' ? 'pix' : undefined,

        // Token só é enviado se for cartão
        token: paymentMethod !== 'pix' ? cardToken : undefined,

        // Parcelas só fazem sentido para cartão
        installments: paymentMethod !== 'pix'
          ? Number(installments || 1)
          : undefined,

        payer: {
          email: payer.email,

          first_name: firstName,
          last_name: lastName,

          identification: {
            type: 'CPF',
            number: cpf
          },

          // Endereço é opcional, mas enviado se existir
          address: payer.address
            ? {
                zip_code: payer.address.zip,
                street_name: payer.address.street,
                street_number: payer.address.number,
                neighborhood: payer.address.neighborhood,
                city: payer.address.city,
                federal_unit: payer.address.state
              }
            : undefined
        },

      // Webhook (obrigatório em produção)
      notification_url: 'https://ligative-pleasedly-audie.ngrok-free.dev/api/webhooks/mercadopago'
    }
  };

    const response = await payment.create(paymentData);

    return res.status(201).json({
      id: response.id,
      status: response.status,
      status_detail: response.status_detail,
      pix: response.point_of_interaction?.transaction_data || null
    });

  } catch (error: any) {
    console.error('Erro Mercado Pago:', error);

    return res.status(500).json({
      error: 'Erro ao processar pagamento',
      message: error?.message || 'Erro desconhecido'
    });
  }
});

/**
 * ETAPA 6: WEBHOOK
 */
app.post('/api/webhooks/mercadopago', async (req, res) => {
  const { action, data, type } = req.body;

  if (type === 'payment' || action?.includes('payment')) {
    const paymentId = data?.id || req.query.id;

    try {
      const p = await payment.get({ id: String(paymentId) });

      if (p.status === 'approved') {
        console.log(`✅ PAGAMENTO APROVADO: ${paymentId}`);
        // TODO: atualizar banco, liberar pedido, etc
      } else {
        console.log(`ℹ️ Status ${p.status} para ${paymentId}`);
      }
    } catch (e) {
      console.error('Erro ao validar webhook:', e);
    }
  }

  res.sendStatus(200);
});

app.listen(3333, () => {
  console.log('🚀 Backend de Pagamentos rodando em http://localhost:3333');
});

app.post('/api/webhooks/mercadopago', async (req, res) => {
  try {
    const { type, action, data } = req.body;

    // O Mercado Pago pode mandar por query também
    const paymentId = data?.id || req.query.id;

    if (!paymentId) {
      return res.sendStatus(200);
    }

    // Só processamos pagamentos
    if (type === 'payment' || action?.includes('payment')) {
      const paymentInfo = await payment.get({
        id: String(paymentId),
      });

      console.log('🔔 WEBHOOK RECEBIDO');
      console.log('ID:', paymentInfo.id);
      console.log('STATUS:', paymentInfo.status);
      console.log('DETAIL:', paymentInfo.status_detail);

      /**
       * STATUS POSSÍVEIS IMPORTANTES
       * approved → pagamento confirmado
       * rejected → recusado
       * pending → aguardando (PIX)
       * in_process → cartão em análise
       */

      if (paymentInfo.status === 'approved') {
        console.log('✅ PAGAMENTO APROVADO');

        // 🔥 AQUI você atualiza seu pedido no banco
        // exemplo:
        // await updateOrderStatus(paymentInfo.id, 'paid')

      } else if (paymentInfo.status === 'rejected') {
        console.log('❌ PAGAMENTO RECUSADO');

      } else {
        console.log('⏳ PAGAMENTO EM PROCESSO');
      }
    }

    // SEMPRE responder 200
    res.sendStatus(200);
  } catch (error) {
    console.error('Erro no webhook:', error);
    res.sendStatus(200);
  }
});

