import React, { useEffect, useState } from "react";
import axios from "axios";

const CategoryPage = ({ category, onSelectProduct, onBack }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:5000/api/products");
        const allProducts = Array.isArray(res.data)
          ? res.data
          : res.data.products || [];

        const rawCategory = (category || "").trim();

        // যদি সার্চ কোয়েরি আসে (যেমন: "Search: lahenga")
        if (rawCategory.toLowerCase().startsWith("search:")) {
          const searchTerm = rawCategory
            .replace(/^search:/i, "")
            .trim()
            .toLowerCase();

          const searched = allProducts.filter((item) => {
            const name = (item.name || "").toLowerCase();
            const cat = (item.category || "").toLowerCase();
            const desc = (item.description || "").toLowerCase();
            return (
              name.includes(searchTerm) ||
              cat.includes(searchTerm) ||
              desc.includes(searchTerm)
            );
          });
          setProducts(searched);
        } else {
          // সাধারণ ক্যাটাগরি ফিল্টার (Bridal, Bridal collection, Party saree, Silk, New in)
          const cleanTarget = rawCategory
            .toLowerCase()
            .replace("collection", "")
            .trim();

          const filtered = allProducts.filter((item) => {
            const itemCat = (item.category || "")
              .toLowerCase()
              .replace("collection", "")
              .trim();

            if (!cleanTarget || cleanTarget === "all") return true;

            return (
              itemCat === cleanTarget ||
              itemCat.includes(cleanTarget) ||
              cleanTarget.includes(itemCat)
            );
          });
          setProducts(filtered);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12 px-4 sm:px-8 lg:px-16">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          {onBack && (
            <button
              onClick={onBack}
              className="text-sm text-stone-500 hover:text-stone-900 mb-2 inline-flex items-center gap-1 transition"
            >
              ← Back to Home
            </button>
          )}
          <h1 className="text-3xl font-serif text-stone-900 capitalize">
            {category || "All Sarees"}
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            {loading
              ? "Loading collection..."
              : `${products.length} ${products.length === 1 ? "item" : "items"} found`}
          </p>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="text-center py-20 text-stone-500">
            Loading sarees...
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-stone-200">
            <p className="text-lg text-stone-600 font-medium">
              No products found in "{category}"
            </p>
            <p className="text-sm text-stone-400 mt-1">
              Check back later or explore other collections.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => {
              const imageUrl = product.image?.startsWith("http")
                ? product.image
                : `http://localhost:5000${product.image?.startsWith("/") ? "" : "/"}${product.image}`;

              return (
                <div
                  key={product._id || product.id}
                  onClick={() => onSelectProduct && onSelectProduct(product)}
                  className="group bg-white rounded-xl overflow-hidden border border-stone-200 hover:shadow-lg transition duration-300 cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    {product.stock <= 0 && (
                      <span className="absolute top-3 left-3 bg-red-600 text-white text-xs px-2.5 py-1 rounded">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-amber-700 font-medium">
                        {product.category}
                      </span>
                      <h3 className="text-lg font-medium text-stone-900 mt-1 line-clamp-1">
                        {product.name}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-stone-100">
                      <span className="text-lg font-semibold text-stone-900">
                        ৳{product.price}
                      </span>
                      <span className="text-xs text-stone-500">
                        {product.stock > 0
                          ? `${product.stock} in stock`
                          : "Sold out"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;