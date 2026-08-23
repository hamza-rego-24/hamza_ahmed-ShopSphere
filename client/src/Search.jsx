import { useMemo, useState } from "react";
import { useAuth } from "./Auth";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useProd } from "./productsContext";
import ProductsList from "./components/ProductsList";
import SortModal from "./components/SortModal";

export default function Search() {
  const { page, setPage, count } = useProd();
  const { user, isLoading: authLoading } = useAuth();
  const { userId } = user;


  const [optionA, setOptionA] = useState(true);
  const [optionB, setOptionB] = useState(false);
  const [optionC, setOptionC] = useState(false);
  const [optionD, setOptionD] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("price");
  const [sortOrder, setSortOrder] = useState("asc");
  const [sortOpen, setSortOpen] = useState(false);

  const sortLabel = useMemo(() => {
    const orderLabel = sortOrder === "asc" ? "Ascending" : "Descending";
    const byLabel = sortBy === "price" ? "Price" : sortBy === "name" ? "Name" : "Featured";
    return `${byLabel} • ${orderLabel}`;
  }, [sortBy, sortOrder]);

  return (

    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
        <div className="flex flex-col md:flex-row gap-gutter">
          <aside className="w-full md:w-64 flex-shrink-0">
            <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] sticky top-28">
              <h2 className="font-headline-md text-headline-md mb-6 text-on-surface">Filters</h2>

              <div className="mb-8">
                <h3 className="font-label-sm text-label-sm mb-4 text-on-surface-variant uppercase tracking-wider">Search</h3>
                <div className="space-y-3">
                  <div className="flex items-center bg-surface-container rounded-full px-4 py-2 border border-outline-variant focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container transition-all">
                    <span className="material-symbols-outlined text-secondary mr-2">search</span>
                    <input
                      onChange={(e) => {
                        setPage(1);
                        setSearchTerm(e.target.value);
                      }}
                      className="bg-transparent border-none focus:ring-0 p-0 text-body-md font-body-md text-on-surface outline-none w-48"
                      placeholder="Search..."
                      type="text"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="font-label-sm text-label-sm mb-4 text-on-surface-variant uppercase tracking-wider">Category</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      checked={optionA}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPage(1);
                        setOptionA(checked);
                        if (checked) {
                          setOptionB(false);
                          setOptionC(false);
                          setOptionD(false);
                        }
                      }}
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
                      type="checkbox"
                    />
                    <span className="group-hover:text-primary transition-colors">All Products</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      checked={optionB}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPage(1);
                        setOptionB(checked);
                        if (checked) {
                          setOptionA(false);
                        } else {
                          setOptionA(!checked && !optionC && !optionD);
                        }
                      }}
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
                      type="checkbox"
                    />
                    <span className="group-hover:text-primary transition-colors">Electronics</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      checked={optionC}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPage(1);
                        setOptionC(checked);
                        if (checked) {
                          setOptionA(false);
                        } else {
                          setOptionA(!checked && !optionB && !optionD);
                        }
                      }}
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
                      type="checkbox"
                    />
                    <span className="group-hover:text-primary transition-colors">Fashion</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      checked={optionD}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPage(1);
                        setOptionD(checked);
                        if (checked) {
                          setOptionA(false);
                        } else {
                          setOptionA(!checked && !optionB && !optionC);
                        }
                      }}
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
                      type="checkbox"
                    />
                    <span className="group-hover:text-primary transition-colors">Home</span>
                  </label>
                </div>
              </div>

              {/* <div className="mb-8">
                <h3 className="font-label-sm text-label-sm mb-4 text-on-surface-variant uppercase tracking-wider">Price Range</h3>
                <div className="space-y-4">
                  <input className="w-full accent-primary cursor-pointer" max="1000" min="0" type="range" />
                  <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                    <span>$0</span>
                    <span>$1000+</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-label-sm text-label-sm mb-4 text-on-surface-variant uppercase tracking-wider">Rating</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input className="w-5 h-5 border-outline-variant text-primary focus:ring-primary cursor-pointer" name="rating" type="radio" />
                    <div className="flex text-primary">
                      <span className="material-symbols-outlined filled-icon text-[20px]">star</span>
                      <span className="material-symbols-outlined filled-icon text-[20px]">star</span>
                      <span className="material-symbols-outlined filled-icon text-[20px]">star</span>
                      <span className="material-symbols-outlined filled-icon text-[20px]">star</span>
                      <span className="material-symbols-outlined text-[20px]">star</span>
                    </div>
                  </label>
                </div>
              </div> */}
            </div>
          </aside>

          <section className="flex-grow">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-2">Discover</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant">Showing {count} results</p>
              </div>

              <div className="hidden md:flex gap-4">
                <button
                  type="button"
                  onClick={() => setSortOpen(true)}
                  className="inline-flex items-center justify-center px-4 py-2 bg-surface-container-low rounded-full font-label-sm text-label-sm text-on-surface cursor-pointer hover:bg-surface-container transition-colors"
                >
                  Sort: {sortLabel}
                  <span className="material-symbols-outlined ml-2 text-[18px]">expand_more</span>
                </button>
              </div>

              <div className="md:hidden mb-6">
                <button
                  type="button"
                  onClick={() => setSortOpen(true)}
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-surface-container-low rounded-xl font-label-sm text-label-sm text-on-surface cursor-pointer hover:bg-surface-container transition-colors"
                >
                  Sort: {sortLabel}
                  <span className="material-symbols-outlined ml-2 text-[18px]">expand_more</span>
                </button>
              </div>

            </div>

            <SortModal
              isOpen={sortOpen}
              onClose={() => setSortOpen(false)}
              initialSortBy={sortBy}
              initialSortOrder={sortOrder}
              onConfirm={(nextSortBy, nextSortOrder) => {
                // map “Featured” -> backend-supported “price” (handled in SortModal label)
                setSortBy(nextSortBy === "featured" ? "price" : nextSortBy);
                setSortOrder(nextSortOrder);
                setPage(1);
                setSortOpen(false);
              }}
            />

            <ProductsList
              optionA={optionA}
              optionB={optionB}
              optionC={optionC}
              optionD={optionD}
              searchTerm={searchTerm}
              sortBy={sortBy}
              sortOrder={sortOrder}
              page={page}
            />

          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}


