-- =====================================================
-- Finance Tracker - Seed Data for Categories
-- Default categories with Material Design icon names
-- Reference: https://fonts.google.com/icons
-- =====================================================

-- Income Categories
INSERT INTO categories (name, type, icon, color, is_system) VALUES
('Salary', 'income', 'work', '#4CAF50', true),
('Freelance', 'income', 'laptop_mac', '#8BC34A', true),
('Investment Returns', 'income', 'trending_up', '#009688', true),
('Business Income', 'income', 'business_center', '#00BCD4', true),
('Gifts', 'income', 'card_giftcard', '#03A9F4', true),
('Refunds', 'income', 'replay', '#2196F3', true),
('Other Income', 'income', 'add_circle', '#3F51B5', true);

-- Expense Categories - Essential
INSERT INTO categories (name, type, icon, color, is_system) VALUES
('Housing', 'expense', 'home', '#F44336', true),
('Utilities', 'expense', 'lightbulb', '#E91E63', true),
('Groceries', 'expense', 'shopping_cart', '#9C27B0', true),
('Transportation', 'expense', 'directions_car', '#673AB7', true),
('Health & Medical', 'expense', 'local_hospital', '#3F51B5', true),
('Insurance', 'expense', 'security', '#2196F3', true);

-- Expense Categories - Lifestyle
INSERT INTO categories (name, type, icon, color, is_system) VALUES
('Dining Out', 'expense', 'restaurant', '#03A9F4', true),
('Entertainment', 'expense', 'theaters', '#00BCD4', true),
('Shopping', 'expense', 'shopping_bag', '#009688', true),
('Sports & Fitness', 'expense', 'fitness_center', '#4CAF50', true),
('Travel', 'expense', 'flight', '#8BC34A', true),
('Hobbies', 'expense', 'palette', '#CDDC39', true);

-- Expense Categories - Financial
INSERT INTO categories (name, type, icon, color, is_system) VALUES
('Subscriptions', 'expense', 'subscriptions', '#FFEB3B', true),
('Debt Payments', 'expense', 'credit_card', '#FFC107', true),
('Savings', 'expense', 'savings', '#FF9800', true),
('Investments', 'expense', 'show_chart', '#FF5722', true),
('Education', 'expense', 'school', '#795548', true);

-- Expense Categories - Others
INSERT INTO categories (name, type, icon, color, is_system) VALUES
('Gifts & Donations', 'expense', 'volunteer_activism', '#9E9E9E', true),
('Pet Care', 'expense', 'pets', '#607D8B', true),
('Home Maintenance', 'expense', 'build', '#546E7A', true),
('Taxes', 'expense', 'receipt_long', '#FF6F00', true),
('Other Expenses', 'expense', 'remove_circle', '#78909C', true);

-- =====================================================
-- Display category statistics
-- =====================================================
SELECT 
    type,
    COUNT(*) as category_count
FROM categories
WHERE is_system = true
GROUP BY type
ORDER BY type;
