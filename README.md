# Garimpo de Ofertas — loja de afiliados multi-lojas

Site pronto pra publicar hoje, com estrutura para Amazon, Mercado Livre, Shopee e Awin (Nike e outras marcas).

## O que já está pronto
- Homepage, catálogo com busca/filtro, blog (2 artigos de exemplo) e página de aviso de afiliado.
- Visual próprio (não é template genérico), responsivo, rápido (HTML/CSS/JS puro, sem framework pesado).
- Estrutura de dados (`data/products.json`) fácil de editar manualmente.
- Um exemplo real de automação (Awin + GitHub Actions) que atualiza produtos sozinho todo dia.

## O que **não** dá pra automatizar 100%, e por quê
Sendo direto, porque isso evita frustração lá na frente:

1. **"Vender no automático, buscando clientes todo dia" não existe de graça.** Nenhuma ferramenta traz visitantes novos sem alguém alimentando o site (conteúdo, SEO, redes sociais ou anúncio pago). O que dá pra automatizar é a **atualização de produtos** — trazer clientes de verdade ainda depende de tráfego.
2. **Nem toda API de afiliado é aberta.** A Awin tem feed de produtos fácil de automatizar. Amazon (PA-API), Mercado Livre e Shopee exigem aprovação separada, volume mínimo de vendas em alguns casos, e têm regras próprias de uso — não dá pra "plugar e pronto" sem passar pelo cadastro de cada uma.
3. **Automação real = manutenção mínima, não manutenção zero.** Depois de configurado, o robô do GitHub Actions atualiza os produtos da Awin todo dia sozinho — mas você (ou alguém) ainda precisa: publicar posts novos no blog de vez em quando, divulgar nas redes, e trocar links de afiliado quando expirar.

## Como publicar (grátis, hoje mesmo)
Você disse que ainda não tem domínio/hospedagem — o caminho mais rápido e gratuito:

1. Crie uma conta no [GitHub](https://github.com) (se ainda não tiver).
2. Crie um repositório novo e suba todos os arquivos desta pasta.
3. Crie uma conta na [Vercel](https://vercel.com) (login com o GitHub) — plano gratuito é suficiente.
4. Na Vercel, clique em "New Project", selecione o repositório e clique em "Deploy".
5. Pronto — em ~1 minuto seu site está no ar em um endereço tipo `garimpo-de-ofertas.vercel.app`.
6. Quando quiser um domínio próprio (ex: `garimpodeofertas.com.br`), registre em qualquer registrador (registro.br pra `.com.br`) e conecte na Vercel em Settings > Domains.

Alternativa igualmente gratuita: **GitHub Pages** (Settings > Pages no seu repositório) ou **Netlify** — o processo é parecido.

## Como cadastrar seus links reais de cada loja
Abra `data/products.json` e troque os placeholders:

- **Amazon Associados**: pegue o link "Obter link" na sua conta de associado e cole em `link`.
- **Mercado Livre (Parceiros)**: gere o link com `matt_word` no painel de parceiros e cole em `link`.
- **Shopee (Afiliados)**: use o encurtador `s.shopee.com.br` gerado no seu painel de afiliado.
- **Awin (inclui Nike)**: gere o link no formato `awin1.com/cread.php?awinmid=...&awinaffid=SEU-ID` no painel Awin.

Troque também `image` pela foto real do produto (pode usar a própria imagem do anúncio, respeitando os termos de cada programa).

## Automação real que já vem configurada (Awin)
1. No seu painel Awin, gere um **API Token** e pegue o **Advertiser ID** da Nike (ou outra marca que você promova).
2. No GitHub, vá em `Settings > Secrets and variables > Actions` do seu repositório e crie:
   - `AWIN_API_TOKEN`
   - `AWIN_ADVERTISER_ID`
3. O workflow em `.github/workflows/update-products.yml` já está configurado pra rodar todo dia às 6h (horário de Brasília) chamando `scripts/fetch-products.js`, que busca os produtos da Awin e atualiza `data/products.json` automaticamente, direto no repositório.
4. Isso também dispara um novo deploy automático na Vercel (ela redeploya sempre que detecta um commit novo).

Isso é 100% automático depois de configurado uma vez — é o pedaço do seu pedido que realmente dá pra deixar "no piloto automático".

## Amazon, Mercado Livre e Shopee — automação (exige aprovação de cada uma)
Essas três não têm feed público tão simples quanto a Awin. Os caminhos oficiais:

- **Amazon PA-API (Product Advertising API)**: precisa de conta de associado com pelo menos 3 vendas qualificadas nos últimos 180 dias pra liberar acesso.
- **Mercado Livre**: tem API de parceiros (developers.mercadolivre.com.br), com cadastro de aplicação e OAuth2.
- **Shopee**: programa de afiliados tem API própria mediante aprovação (Shopee Affiliate Open API).

O padrão de integração é o mesmo que já montamos pra Awin (buscar → mapear campos → salvar em `products.json`). Assim que você tiver acesso aprovado em alguma dessas, me manda a documentação/credenciais de teste que eu adapto o `scripts/fetch-products.js` pra puxar de lá também.

## Trazendo clientes de verdade (a parte que exige ação sua)
Nenhum código substitui isso, mas ajuda muito:
- **Publicar 1-2 posts de blog por semana** com termos que as pessoas buscam no Google (ex: "melhor air fryer custo benefício 2026") — o blog já está estruturado pra isso.
- **Compartilhar as ofertas do dia** em um canal do WhatsApp, grupo do Telegram ou Instagram — isso é o que mais gera venda recorrente em sites de cupom/oferta no Brasil.
- **Cadastrar o site no Google Search Console** (gratuito) assim que publicar, pra acelerar a indexação.

## Estrutura de arquivos
```
garimpo-ofertas/
├── index.html              → homepage
├── produtos.html           → catálogo completo com busca/filtro
├── sobre.html              → aviso de afiliado (obrigatório)
├── blog/                   → artigos de conteúdo (SEO)
├── css/style.css           → identidade visual
├── js/main.js              → lógica de filtro/busca/render
├── data/products.json      → seus produtos (edite aqui)
├── api/update-products.js  → exemplo de função serverless (Vercel)
├── scripts/fetch-products.js → script rodado pela automação diária
└── .github/workflows/update-products.yml → o "robô" que roda todo dia
```
