import { CategoryForm } from "@/components/admin/category-form";

export default function NewCategoryPage() {
  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-semibold text-ink">New Category</h1>
      <CategoryForm />
    </div>
  );
}
