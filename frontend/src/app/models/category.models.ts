export interface Category {
    id: string;
    name: string;
    type: 'Income' | 'Expense' | 'Transfer';
    icon: string;
    color: string;
    isSystem: boolean;
    isCustom: boolean;
    parentId?: string;
    subCategories?: Category[];
}
