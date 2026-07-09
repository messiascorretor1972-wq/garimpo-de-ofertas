// ============================================
// Script rodado pelo GitHub Actions (.github/workflows/update-products.yml)
// Busca produtos da Awin e reescreve data/products.json.
// Depois de aprovado nas outras APIs (Amazon PA-API, Mercado Livre,
// Shopee), duplique o padrão abaixo: buscar -> mapear -> juntar no
// mesmo array -> salvar.
// ============================================

const fs = require("fs");
const path = require("path");

const AWIN_API_TOKEN = process.env.AWIN_API_TOKEN;
const AWIN_ADVERTISER_ID = process.env.AWIN_ADVERTISER_ID;

async function fetchAwinProducts() {
  if (!AWIN_API_TOKEN || !AWIN_ADVERTISER_ID) {
    console.warn(
      "AWIN_API_TOKEN / AWIN_ADVERTISER_ID não configurados — mantendo produtos existentes."
    );
    return null;
  }

  const feedUrl = `https://productdata.awin.com/datafeed/download/apikey/${AWIN_API_TOKEN}/language/pt/fid/${AWIN_ADVERTISER_ID}/format/json`;

  const response = await fetch(feedUrl);
  if (!response.ok) {
    throw new Error(`Awin respondeu com status ${response.status}`);
  }

  const rawProducts = await response.json();

  return rawProducts.slice(0, 20).map((item, i) => ({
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
}

async function main() {
  const dataPath = path.join(__dirname, "..", "data", "products.json");
  const currentProducts = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  const awinProducts = await fetchAwinProducts();

  if (!awinProducts) {
    console.log("Nenhuma atualização feita.");
    return;
  }

  // Mantém produtos manuais de outras lojas (que não vieram da Awin)
  // e substitui só os produtos com id começando em "awin_".
  const manualProducts = currentProducts.filter((p) => !p.id.startsWith("awin_"));
  const merged = [...manualProducts, ...awinProducts];

  fs.writeFileSync(dataPath, JSON.stringify(merged, null, 2));
  console.log(`Produtos atualizados: ${merged.length} no total (${awinProducts.length} da Awin).`);
}

main().catch((err) => {
  console.error("Erro ao atualizar produtos:", err);
  process.exit(1);
});
