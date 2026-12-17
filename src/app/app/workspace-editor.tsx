
"use client";

import { useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  status: "Ideja" | "U pripremi" | "Objavljen";
};

type WorkspaceData = {
  brand_name?: string;
  test?: string;
  products?: Product[];
  [key: string]: unknown;
};

const emptyProduct: Product = {
  id: "",
  name: "",
  description: "",
  price: "",
  category: "E-book",
  status: "Ideja",
};

export default function WorkspaceEditor() {
  const [data, setData] = useState<WorkspaceData>({});
  const [product, setProduct] = useState<Product>(emptyProduct);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const products = Array.isArray(data.products) ? data.products : [];
  const published = products.filter((item) => item.status === "Objavljen").length;
  const preparing = products.filter((item) => item.status === "U pripremi").length;

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/api/workspace-data");

        if (!response.ok) {
          throw new Error("Podaci nisu uspešno učitani.");
        }

        const result = await response.json();
        setData(result.data ?? {});
        setMessage("Podaci su učitani iz Supabase baze.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Greška pri učitavanju.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  async function saveData(updatedData: WorkspaceData = data) {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/workspace-data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Čuvanje nije uspelo.");
      }

      setData(updatedData);
      setMessage("Uspešno sačuvano u Supabase bazi.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Greška pri čuvanju.");
    } finally {
      setSaving(false);
    }
  }

  function addProduct() {
    if (!product.name.trim()) {
      setMessage("Unesi naziv proizvoda.");
      return;
    }

    const newProduct = {
      ...product,
      id: crypto.randomUUID(),
    };

    const updatedData = {
      ...data,
      products: [...products, newProduct],
    };

    setProduct(emptyProduct);
    saveData(updatedData);
  }

  function deleteProduct(id: string) {
    const updatedData = {
      ...data,
      products: products.filter((item) => item.id !== id),
    };

    saveData(updatedData);
  }

  if (loading) {
    return <div className="editor-loading">Učitavanje radnog prostora...</div>;
  }

  return (
    <div className="hub-editor">
      <section className="brand-card">
        <div className="section-heading">
          <div>
            <span className="editor-eyebrow">IDENTITET BRENDA</span>
            <h2>Podešavanje brenda</h2>
            <p>Prilagodi radni prostor svom poslovanju.</p>
          </div>
          <div className="brand-icon">✦</div>
        </div>

        <div className="brand-form">
          <label htmlFor="brand-name">Naziv brenda</label>
          <input
            id="brand-name"
            value={data.brand_name ?? ""}
            onChange={(event) =>
              setData((previous) => ({
                ...previous,
                brand_name: event.target.value,
              }))
            }
            placeholder="Unesi naziv svog brenda"
          />

          <button
            className="hub-secondary-button"
            onClick={() => saveData()}
            disabled={saving}
          >
            {saving ? "Čuvanje..." : "Sačuvaj brend"}
          </button>
        </div>
      </section>

      <section className="products-section">
        <div className="products-header">
          <div>
            <span className="editor-eyebrow">TVOJ DIGITALNI BIZNIS</span>
            <h2>Digitalni proizvodi</h2>
            <p>Organizuj, planiraj i prati svoje digitalne proizvode na jednom mestu.</p>
          </div>
          <div className="products-symbol">✧</div>
        </div>

        <div className="product-stats">
          <article className="product-stat">
            <span className="stat-icon">▤</span>
            <span className="stat-label">Ukupno proizvoda</span>
            <strong>{products.length}</strong>
            <span className="stat-note">U tvojoj biblioteci</span>
          </article>

          <article className="product-stat">
            <span className="stat-icon stat-icon-gold">✦</span>
            <span className="stat-label">Objavljeni proizvodi</span>
            <strong>{published}</strong>
            <span className="stat-note">Spremni za prodaju</span>
          </article>

          <article className="product-stat">
            <span className="stat-icon stat-icon-green">◷</span>
            <span className="stat-label">U pripremi</span>
            <strong>{preparing}</strong>
            <span className="stat-note">Proizvodi u razvoju</span>
          </article>
        </div>

        <div className="product-form-card">
          <div className="form-card-heading">
            <div className="form-heading-icon">+</div>
            <div>
              <h3>Dodaj novi proizvod</h3>
              <p>Unesi osnovne informacije o svom digitalnom proizvodu.</p>
            </div>
          </div>

          <div className="product-form-grid">
            <div className="hub-field">
              <label htmlFor="product-name">Naziv proizvoda *</label>
              <input
                id="product-name"
                value={product.name}
                onChange={(event) =>
                  setProduct({ ...product, name: event.target.value })
                }
                placeholder="Npr. AI Prompt paket"
              />
            </div>

            <div className="hub-field">
              <label htmlFor="product-price">Cena proizvoda (€)</label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                value={product.price}
                onChange={(event) =>
                  setProduct({ ...product, price: event.target.value })
                }
                placeholder="Npr. 19.99"
              />
            </div>

            <div className="hub-field">
              <label htmlFor="product-category">Kategorija</label>
              <select
                id="product-category"
                value={product.category}
                onChange={(event) =>
                  setProduct({ ...product, category: event.target.value })
                }
              >
                <option>E-book</option>
                <option>Prompt paket</option>
                <option>Online kurs</option>
                <option>Radna sveska</option>
                <option>Šablon</option>
                <option>Ostalo</option>
              </select>
            </div>

            <div className="hub-field">
              <label htmlFor="product-status">Status proizvoda</label>
              <select
                id="product-status"
                value={product.status}
                onChange={(event) =>
                  setProduct({
                    ...product,
                    status: event.target.value as Product["status"],
                  })
                }
              >
                <option>Ideja</option>
                <option>U pripremi</option>
                <option>Objavljen</option>
              </select>
            </div>

            <div className="hub-field field-full">
              <label htmlFor="product-description">Opis proizvoda</label>
              <textarea
                id="product-description"
                value={product.description}
                onChange={(event) =>
                  setProduct({ ...product, description: event.target.value })
                }
                placeholder="Opiši šta proizvod sadrži i kome je namenjen..."
                rows={4}
              />
            </div>
          </div>

          <div className="form-footer">
            <span className="form-hint">* Obavezno polje</span>
            <button
              className="hub-primary-button"
              onClick={addProduct}
              disabled={saving}
            >
              {saving ? "Čuvanje..." : "+ Dodaj proizvod"}
            </button>
          </div>
        </div>

        <div className="my-products-header">
          <div>
            <h3>Moji proizvodi</h3>
            <p>Pregled svih proizvoda u tvom radnom prostoru.</p>
          </div>
          <span className="product-count">{products.length} proizvoda</span>
        </div>

        {products.length === 0 ? (
          <div className="products-empty">
            <div className="empty-icon">◇</div>
            <h3>Još nema proizvoda</h3>
            <p>Dodaj svoj prvi digitalni proizvod kroz formu iznad.</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((item) => (
              <article key={item.id} className="product-card">
                <div className="product-card-top">
                  <span className="product-category">{item.category}</span>
                  <span className={`product-status status-${item.status === "Objavljen" ? "published" : item.status === "U pripremi" ? "preparing" : "idea"}`}>
                    {item.status}
                  </span>
                </div>

                <div className="product-card-icon">✧</div>
                <h3>{item.name}</h3>
                <p className="product-description">
                  {item.description || "Opis proizvoda još nije unet."}
                </p>

                <div className="product-card-footer">
                  <div>
                    <span className="price-label">Cena proizvoda</span>
                    <strong className="product-price">
                      {item.price ? `${item.price} €` : "Nije određena"}
                    </strong>
                  </div>

                  <button
                    className="delete-product-button"
                    onClick={() => deleteProduct(item.id)}
                    disabled={saving}
                    title="Obriši proizvod"
                  >
                    Obriši
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {message && (
        <div className={`editor-message ${message.includes("Greška") || message.includes("nije") ? "message-error" : ""}`}>
          <span>{message.includes("Greška") || message.includes("nije") ? "!" : "✓"}</span>
          {message}
        </div>
      )}
    </div>
  );
}
