import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Modal from "./Modal";
import api from "../Axios";

const CATEGORIES = ["fashion", "electronics", "home"];

const INITIAL_FORM = {
  name: "",
  stock: "",
  subtitle: "",
  description: "",
  price: "",
  category: "",
};

export default function AddProductModal({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setImageFile(null);
    setImagePreview(null);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: "Only JPEG, PNG, WebP, and GIF images are allowed" }));
      e.target.value = "";
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: "Image must be less than 5MB" }));
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setErrors((prev) => ({ ...prev, image: "" }));

    // Create preview URL
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Product name is required";
    }

    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
      newErrors.price = "Please enter a valid price greater than 0";
    }

    if (!form.stock || isNaN(Number(form.stock)) || Number(form.stock) < 0) {
      newErrors.stock = "Please enter a valid stock quantity";
    }

    if (!form.category) {
      newErrors.category = "Please select a category";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!imageFile) {
      newErrors.image = "Product image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const { mutate: addProduct, isPending } = useMutation({
    mutationFn: async (formData) => {
      const response = await api.post("/products-add", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
      queryClient.invalidateQueries(["productsNum"]);
      queryClient.invalidateQueries(["categories"]);
      resetForm();
      onClose();
    },
    onError: (err) => {
      // Error toast is handled globally by the interceptor
      console.error("Failed to add product:", err);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("stock", form.stock);
    formData.append("subtitle", form.subtitle.trim());
    formData.append("description", form.description.trim());
    formData.append("price", form.price);
    formData.append("category", form.category);
    formData.append("image", imageFile);

    addProduct(formData);
  };

  const renderField = (label, name, type = "text", options = {}) => {
    const { placeholder, required = true, min, step } = options;
    const hasError = !!errors[name];
    const inputClasses = `w-full px-4 py-2.5 rounded-lg border text-sm transition-colors outline-none ${
      hasError
        ? "border-error bg-error/5 text-on-surface focus:border-error"
        : "border-outline-variant bg-surface-container-lowest text-on-surface focus:border-primary"
    } placeholder:text-on-surface-variant/60`;

    return (
      <div className="flex flex-col gap-1.5">
        <label className="font-label-sm text-label-sm text-on-surface font-semibold">
          {label}
          {!required && <span className="text-on-surface-variant/60 font-normal ml-1">(optional)</span>}
        </label>
        {type === "textarea" ? (
          <textarea
            name={name}
            value={form[name]}
            onChange={handleChange}
            placeholder={placeholder}
            rows={3}
            className={`${inputClasses} resize-none`}
          />
        ) : type === "select" ? (
          <select name={name} value={form[name]} onChange={handleChange} className={`${inputClasses} appearance-none cursor-pointer`}>
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            name={name}
            value={form[name]}
            onChange={handleChange}
            placeholder={placeholder}
            min={min}
            step={step}
            className={inputClasses}
          />
        )}
        {hasError && <p className="font-body-sm text-body-sm text-error mt-0.5">{errors[name]}</p>}
      </div>
    );
  };

  const modalActions = (
    <div className="flex justify-end gap-3">
      <button
        type="button"
        onClick={handleClose}
        disabled={isPending}
        className="px-5 py-2.5 rounded-lg bg-surface-container font-label-sm text-label-sm font-semibold text-on-surface hover:-translate-y-0.5 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Cancel
      </button>
      <button
        type="submit"
        form="add-product-form"
        disabled={isPending}
        className="px-6 py-2.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-bold hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {isPending && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {isPending ? "Adding Product..." : "Add Product"}
      </button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Product" actions={modalActions}>
      <form id="add-product-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Name & Category row */}
        <div className="grid grid-cols-2 gap-4">
          {renderField("Product Name", "name", "text", { placeholder: "e.g. Wireless Headphones" })}
          {renderField("Category", "category", "select")}
        </div>

        {/* Subtitle */}
        {renderField("Subtitle", "subtitle", "text", { placeholder: "A short tagline (optional)", required: false })}

        {/* Description */}
        {renderField("Description", "description", "textarea", { placeholder: "Describe your product in detail..." })}

        {/* Price & Stock row */}
        <div className="grid grid-cols-2 gap-4">
          {renderField("Price ($)", "price", "number", { placeholder: "0.00", min: "0.01", step: "0.01" })}
          {renderField("Stock", "stock", "number", { placeholder: "0", min: "0", step: "1" })}
        </div>

        {/* Image Upload */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label-sm text-label-sm text-on-surface font-semibold">
            Product Image
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
              errors.image
                ? "border-error bg-error/5"
                : imagePreview
                  ? "border-primary bg-primary/5"
                  : "border-outline-variant bg-surface-container-lowest hover:border-primary/50 hover:bg-primary/5"
            }`}
          >
            {imagePreview ? (
              <>
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="absolute inset-0 w-full h-full object-contain p-2"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageFile(null);
                    setImagePreview(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest shadow-md flex items-center justify-center hover:bg-surface-container transition-colors z-10"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/60 mb-1">add_photo_alternate</span>
                <p className="font-body-sm text-body-sm text-on-surface-variant/80">Click to upload image</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant/60">JPEG, PNG, WebP, GIF (max 5MB)</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            className="hidden"
          />
          {errors.image && <p className="font-body-sm text-body-sm text-error mt-0.5">{errors.image}</p>}
        </div>
      </form>
    </Modal>
  );
}

