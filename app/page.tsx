'use client';

import { useState } from "react";

type Product = {
  id: string; name: string; brand: string | null; model: string | null;
  gtin: string | null; category: string; image_url: string | null; slug: string;
};
type Offer = {
  id: string; product_id: string; retailer_name: string; product_url: string;
  affiliate_url: string | null; price_pence: number; delivery_pence: number | null;
  availability: string | null; condition: string; last_seen_at: string;
};
type SearchResult = { products: Product[]; offers: Offer[]; error?: string };

const money = (pence: number | null | undefined) =>
  pence == null ? "Delivery not stated" : new Intl.NumberFormat("en-GB", {
    style: "currency", currency: "GBP",
  }).format(pence / 100);

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search() {
    if (query.trim().length < 2) {
      setError("Enter at least two characters to search.");
      return;
    }
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const response = await fetch(`/api/products/search?q=${encodeURIComponent(query.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Search failed. Please try again.");
      setResults(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const offersFor = (productId: string) =>
    (results?.offers ?? []).filter((offer) => offer.product_id === productId);

  return <>
    <header className="top"><div className="wrap nav">
      <div className="brand">IsItActually<span>Cheap</span></div>
      <small>Independent UK price intelligence</small>
    </div></header>
    <section className="hero"><div className="wrap">
      <h1>Before you buy, check whether the price is actually good.</h1>
      <p>Search products and compare recorded retailer offers. Our aim is to show evidence, not just big discount claims.</p>
      <div className="search">
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void search(); }}
          placeholder="Search a product, brand, model or barcode…" aria-label="Product search" />
        <button className="btn" onClick={() => void search()} disabled={loading}>
          {loading ? "Searching…" : "Check this price"}
        </button>
      </div>
      <div className="trust">✓ Independent verdicts &nbsp; ✓ Evidence-led price history &nbsp; ✓ No paid-for scores</div>
    </div></section>
    <main className="wrap main">
      <section className="panel">
        <h2>Product search</h2>
        <p className="muted">Searches the product catalogue and its recorded active offers. Results depend on approved data being added to the database.</p>
        {error && <p role="alert" className="notice">{error}</p>}
        {results && results.products.length === 0 && <p>No matching products were found in the current catalogue.</p>}
        {results && results.products.map((product) => {
          const offers = offersFor(product.id);
          return <article className="card" key={product.id} style={{ marginTop: 16 }}>
            <h3>{product.name}</h3>
            <p className="muted">{[product.brand, product.model, product.gtin ? `Barcode: ${product.gtin}` : null].filter(Boolean).join(" · ")}</p>
            {offers.length === 0 ? <p>No active retailer offers are currently recorded for this product.</p> :
              <div>{offers.map((offer) => <div key={offer.id} className="result" style={{ marginTop: 10 }}>
                <strong>{offer.retailer_name}</strong>
                <div className="price">{money(offer.price_pence)}</div>
                <p className="muted">Delivery: {money(offer.delivery_pence)} · {offer.condition} · {offer.availability || "Availability not stated"}</p>
                <p className="muted">Last recorded: {new Date(offer.last_seen_at).toLocaleString("en-GB")}</p>
                <a href={offer.affiliate_url || offer.product_url} target="_blank" rel="noopener noreferrer">View retailer offer ↗</a>
                {offer.affiliate_url && <p className="muted">Affiliate link — we may earn a commission.</p>}
              </div>)}</div>}
            <p className="notice">Historical price verdict: not shown until enough verified observations for this exact product are available.</p>
          </article>;
        })}
      </section>
      <div className="heading" style={{ marginTop: 35 }}>
        <div><h2>Built around trust, not retailer influence</h2>
          <div className="muted">Advertising cannot change an independent verdict.</div></div>
      </div>
      <div className="features">
        {[
          ["📈", "Price history", "Timestamped observations show how a product's price changes."],
          ["🛡️", "Evidence-led verdicts", "Transparent rules, confidence levels and minimum data requirements."],
          ["🔔", "Price alerts", "Customers can set a target price and receive notifications."],
          ["🏪", "Retailer comparison", "Compare exact products, sellers, stock and delivery costs."],
          ["🤖", "Buying assistant", "Plain-English explanations based on verified evidence."],
          ["⚖️", "Commercial transparency", "Affiliate links and sponsored placements are clearly disclosed."]
        ].map((item) => <div className="feature" key={item[1]}>
          <div>{item[0]}</div><b>{item[1]}</b><p>{item[2]}</p>
        </div>)}
      </div>
      <p className="notice"><b>Data transparency:</b> Search results show only products and offers stored in the connected database. This does not yet mean every UK retailer is covered, and no historical deal verdict is displayed without sufficient observations.</p>
    </main>
    <footer className="footer"><div className="wrap">IsItActuallyCheap · Independent price transparency</div></footer>
  </>;
}
