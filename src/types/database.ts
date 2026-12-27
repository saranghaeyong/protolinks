export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
}

export interface LinkRecord {
  id: string;
  title: string;
  url: string;
  description: string;
  category_id: string;
  icon: string;
  sort_order: number;
  is_visible: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface LinkInput {
  title: string;
  url: string;
  description: string;
  category_id: string;
  icon: string;
  sort_order: number;
  is_visible: boolean;
  is_featured: boolean;
}

export interface CategoryInput {
  name: string;
  slug: string;
  sort_order: number;
}

export interface DirectoryData {
  version: number;
  updatedAt: string;
  categories: Category[];
  links: LinkRecord[];
}
