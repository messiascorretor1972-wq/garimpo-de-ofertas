// ============================================
// EXEMPLO DE AUTOMAÇÃO REAL — busca produtos da Awin
// ============================================
// Isso é uma Vercel Serverless Function (fica em /api).
// Ela roda no SERVIDOR (não no navegador do visitante), então pode
// usar sua chave de API da Awin com segurança.
//
// A Awin é a única das 4 redes que tem uma API de "product feed"
// aberta e fácil de automatizar. Amazon, Mercado Livre e Shopee
// exigem processos de aprovação separados para acesso a API de
// produtos (Amazon tem o PA-API, mas só libera pra contas com
// vendas recentes; Mercado Livre e Shopee têm APIs de parceiro
// com cadastro à parte). Este arquivo é o modelo — depois de
// aprovado nas outras APIs, o padrão é o mesmo: buscar produtos,
// formatar e salvar em data/products.json.
//
// Variáveis de ambiente necessárias (configurar na Vercel):
//   AWIN_API_TOKEN  -> token OAuth2 da sua conta Awin
//   AWIN_ADVERTISER_ID -> ID do anunciante (ex: Nike) que você promove
//
// Como agendar isso pra rodar sozinho todos os dias:
//   1. Suba este projeto na Vercel.
//   2. Crie um arquivo vercel.json na raiz com um "cron job" apontando
//      pra este endpoint (exemplo já incluso em vercel.json).
//   3. A Vercel vai chamar essa função automaticamente no horário
//      configurado — isso SIM é 100% automático depois de configurado.

export default async function handler(req, res) {
  try {
    const token = process.env.AWIN_API_TOKEN;
    const advertiserId = process.env.AWIN_ADVERTISER_ID;

    if (!token || !advertiserId) {
      return res.status(500).json({
        error:
          "Configure AWIN_API_TOKEN e AWIN_ADVERTISER_ID nas variáveis de ambiente antes de usar esta função.",
      });
    }

    // Endpoint de feed de produtos da Awin (formato real da API de Product Feed).
    // Consulte a documentação da sua conta Awin para a URL exata do seu feed,
    // pois cada anunciante disponibiliza o feed em um formato (CSV/JSON/XML).
    const feedUrl = `https://productdata.awin.com/datafeed/download/apikey/${token}/language/pt/fid/${advertiserId}/format/json`;

    const response = await fetch(feedUrl);
    if (!response.ok) {
      throw new Error(`Awin respondeu com status ${response.status}`);
    }

    const rawProducts = await response.json();

    // Adapte este mapeamento ao formato real retornado pelo seu feed —
    // os nomes de campo variam por anunciante.
    const products = rawProducts.slice(0, 20).map((item, i) => ({
      id: `awin_${i}`,
      title: item.product_name,
      category: "moda",
      store: "nike",
      priceOld: parseFloat(item.rrp_price || item.search_price),
      priceNew: parseFloat(item.search_price),
      image: item.aw_image_url,
      badge: "Novo",
      link: item.aw_deep_link,
    }));

    // Em produção, isso normalmente escreveria no seu banco de dados
    // (ou faria commit no repositório via API do GitHub). Serverless
    // functions não têm disco persistente, então salvar direto em
    // products.json não funciona na Vercel — use um banco (ex: Vercel KV,
    // Supabase, ou um commit automático via GitHub Actions, ver README).

    return res.status(200).json({ ok: true, count: products.length, products });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
