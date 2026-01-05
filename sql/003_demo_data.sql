-- =====================================================
-- Demo Data Generation
-- Creates data for past/current/future months
-- =====================================================

-- =====================================================
-- DEMO USER: Alex Rivera
-- =====================================================

-- Insert user directly
-- safe to run multiple times if we truncate first
INSERT INTO users (id, email, username, password_hash, first_name, last_name) VALUES
('7af219b3-f447-4906-a031-e3f55a32ce29', 'demo@financetracker.com', 'demo_user', '$2a$11$demo_hash_placeholder_change_when_implementing_auth', 'Alex', 'Rivera');

UPDATE users SET password_hash = '$2a$06$Cg1e4yW9syo7miQuM3MtaeF1s9S5Mr6U2mfN2AS5vkhiKOpBNkeD2' WHERE id = '7af219b3-f447-4906-a031-e3f55a32ce29';


-- Main Data Generation Block
DO $$
DECLARE
    -- User & Accounts
    demo_user_id UUID := '7af219b3-f447-4906-a031-e3f55a32ce29';
    checking_account_id UUID;
    savings_account_id UUID;
    credit_card_id UUID;
    cash_wallet_id UUID;
    
    -- Category IDs
    cat_salary UUID;
    cat_freelance UUID;
    cat_investment UUID;
    cat_housing UUID;
    cat_utilities UUID;
    cat_groceries UUID;
    cat_transport UUID;
    cat_dining UUID;
    cat_entertainment UUID;
    cat_shopping UUID;
    cat_health UUID;
    cat_subscriptions UUID;
    
    -- Date Variables
    curr_month DATE := DATE_TRUNC('month', CURRENT_DATE);   -- Start of current month
    prev_1 DATE := curr_month - INTERVAL '1 month';
    prev_2 DATE := curr_month - INTERVAL '2 month';
    prev_3 DATE := curr_month - INTERVAL '3 month';
    prev_4 DATE := curr_month - INTERVAL '4 month';
    prev_5 DATE := curr_month - INTERVAL '5 month';
    next_1 DATE := curr_month + INTERVAL '1 month';
    next_2 DATE := curr_month + INTERVAL '2 month';
    
    -- Loop Variables
    i INT;
    m_start DATE;
    is_future BOOLEAN;
    is_current BOOLEAN;
    
BEGIN
    
    -- =====================================================
    -- CREATE ACCOUNTS
    -- =====================================================
    INSERT INTO accounts (user_id, name, type, balance, currency, description, is_active) VALUES 
    (demo_user_id, 'Main Checking', 'checking', 5240.50, 'USD', 'Primary checking account', true) RETURNING id INTO checking_account_id;
    
    INSERT INTO accounts (user_id, name, type, balance, currency, description, is_active) VALUES 
    (demo_user_id, 'Emergency Fund', 'savings', 12000.00, 'USD', 'Emergency savings', true) RETURNING id INTO savings_account_id;
    
    INSERT INTO accounts (user_id, name, type, balance, currency, description, is_active) VALUES 
    (demo_user_id, 'Visa Card', 'credit', -1850.30, 'USD', 'Main credit card', true) RETURNING id INTO credit_card_id;
    
    INSERT INTO accounts (user_id, name, type, balance, currency, description, is_active) VALUES 
    (demo_user_id, 'Cash Wallet', 'cash', 250.00, 'USD', 'Daily cash', true) RETURNING id INTO cash_wallet_id;
    
    -- =====================================================
    -- GET CATEGORY IDs
    -- =====================================================
    SELECT id INTO cat_salary FROM categories WHERE name = 'Salary' AND type = 'income';
    SELECT id INTO cat_freelance FROM categories WHERE name = 'Freelance' AND type = 'income';
    SELECT id INTO cat_investment FROM categories WHERE name = 'Investment Returns' AND type = 'income';
    SELECT id INTO cat_housing FROM categories WHERE name = 'Housing' AND type = 'expense';
    SELECT id INTO cat_utilities FROM categories WHERE name = 'Utilities' AND type = 'expense';
    SELECT id INTO cat_groceries FROM categories WHERE name = 'Groceries' AND type = 'expense';
    SELECT id INTO cat_transport FROM categories WHERE name = 'Transportation' AND type = 'expense';
    SELECT id INTO cat_dining FROM categories WHERE name = 'Dining Out' AND type = 'expense';
    SELECT id INTO cat_entertainment FROM categories WHERE name = 'Entertainment' AND type = 'expense';
    SELECT id INTO cat_shopping FROM categories WHERE name = 'Shopping' AND type = 'expense';
    SELECT id INTO cat_health FROM categories WHERE name = 'Health & Medical' AND type = 'expense';
    SELECT id INTO cat_subscriptions FROM categories WHERE name = 'Subscriptions' AND type = 'expense';
    
    -- =====================================================
    -- TRANSACTIONS
    -- Pattern: Recurring transactions generated relative to month start reference
    -- =====================================================
    
    -- Loop 1: Past 5 months + Current + Future 2 (Total 8 months)
    -- We'll use a loop from -5 to +2.
    
    FOR i IN -5..2 LOOP
        m_start := curr_month + (i || ' month')::INTERVAL;
        is_future := i > 0;
        is_current := i = 0;
        
        -- future txs sometimes dont show up in recent list depending on sort
        -- but inserting them anyway just incase
        
        -- 1. SALARY (1st of month)
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, checking_account_id, cat_salary, 4500.00, 'income', 'Monthly salary', m_start + INTERVAL '0 days');
        
        -- 2. FREELANCE (Mid-month, random variances)
        IF i % 2 = 0 THEN
             INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
            (demo_user_id, checking_account_id, cat_freelance, 800.00 + (ABS(i)*50), 'income', 'Freelance Project', m_start + INTERVAL '15 days');
        ELSE
             INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
            (demo_user_id, checking_account_id, cat_freelance, 1200.00, 'income', 'Consulting Work', m_start + INTERVAL '12 days');
        END IF;

        -- 3. RENT (5th of month)
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, checking_account_id, cat_housing, 1200.00, 'expense', 'Monthly rent', m_start + INTERVAL '4 days');

        -- 4. UTILITIES (10th of month)
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, checking_account_id, cat_utilities, 150.00 + (ABS(i)*10), 'expense', 'Electric & Water', m_start + INTERVAL '9 days');

        -- 5. GROCERIES (Weekly-ish: 4th, 11th, 18th, 25th)
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, credit_card_id, cat_groceries, 145.60, 'expense', 'Supermarket', m_start + INTERVAL '3 days'),
        (demo_user_id, credit_card_id, cat_groceries, 98.45, 'expense', 'Supermarket', m_start + INTERVAL '10 days'),
        (demo_user_id, credit_card_id, cat_groceries, 112.30, 'expense', 'Supermarket', m_start + INTERVAL '17 days'),
        (demo_user_id, credit_card_id, cat_groceries, 76.80, 'expense', 'Supermarket', m_start + INTERVAL '24 days');

        -- 6. TRANSPORT (8th, 22nd)
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, credit_card_id, cat_transport, 55.00, 'expense', 'Gas Station', m_start + INTERVAL '7 days'),
        (demo_user_id, credit_card_id, cat_transport, 50.00, 'expense', 'Gas Station', m_start + INTERVAL '21 days');

        -- 7. DINING (12th, 24th)
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, credit_card_id, cat_dining, 45.00, 'expense', 'Lunch', m_start + INTERVAL '11 days');
        
        -- expensive dinner, treat yourself
        INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, credit_card_id, cat_dining, 85.00, 'expense', 'Dinner Out', m_start + INTERVAL '23 days');

        -- 8. SAVINGS TRANSFER (End of month: 28th)
        INSERT INTO transactions (user_id, account_id, recipient_account_id, amount, type, description, transaction_date) VALUES
        (demo_user_id, checking_account_id, savings_account_id, 800.00, 'transfer', 'Monthly Savings', m_start + INTERVAL '27 days');
        
        -- 9. RANDOM EXTRAS (Only for current month to make it look "active")
        IF is_current THEN
            INSERT INTO transactions (user_id, account_id, category_id, amount, type, description, transaction_date) VALUES
            (demo_user_id, cash_wallet_id, cat_entertainment, 30.00, 'expense', 'Cinema', m_start + INTERVAL '14 days'),
            (demo_user_id, credit_card_id, cat_shopping, 120.00, 'expense', 'New Clothes', m_start + INTERVAL '5 days');
        END IF;

    END LOOP;
    
    -- =====================================================
    -- CREATE BUDGETS
    -- Budgets are for the CURRENT month usually.
    -- We will create budgets for Current Month AND Next Month.
    -- =====================================================
    
    -- CURRENT MONTH BUDGETS
    INSERT INTO budgets (user_id, category_id, amount, period_start, period_end) VALUES
    (demo_user_id, cat_groceries, 600.00, curr_month, (curr_month + INTERVAL '1 month - 1 day')::date),
    (demo_user_id, cat_dining, 300.00, curr_month, (curr_month + INTERVAL '1 month - 1 day')::date),
    (demo_user_id, cat_entertainment, 150.00, curr_month, (curr_month + INTERVAL '1 month - 1 day')::date),
    (demo_user_id, cat_transport, 200.00, curr_month, (curr_month + INTERVAL '1 month - 1 day')::date),
    (demo_user_id, cat_shopping, 400.00, curr_month, (curr_month + INTERVAL '1 month - 1 day')::date),
    (demo_user_id, cat_utilities, 250.00, curr_month, (curr_month + INTERVAL '1 month - 1 day')::date);
    
    -- NEXT MONTH BUDGETS (Future 1)
    INSERT INTO budgets (user_id, category_id, amount, period_start, period_end) VALUES
    (demo_user_id, cat_groceries, 600.00, next_1, (next_1 + INTERVAL '1 month - 1 day')::date),
    (demo_user_id, cat_dining, 300.00, next_1, (next_1 + INTERVAL '1 month - 1 day')::date);

    -- =====================================================
    -- CREATE GOALS
    -- Goals are long term. Deadlines relative to now.
    -- =====================================================
    INSERT INTO goals (user_id, name, description, target_amount, current_amount, deadline, is_completed) VALUES
    (demo_user_id, 'Emergency Fund', 'Build 6 months of expenses', 15000.00, 12000.00, (curr_month + INTERVAL '6 months')::date, false),
    (demo_user_id, 'Summer Vacation', 'Europe Trip', 3000.00, 1800.00, (curr_month + INTERVAL '8 months')::date, false),
    (demo_user_id, 'New Laptop', 'MacBook Pro', 2500.00, 500.00, (curr_month + INTERVAL '3 months')::date, false);
    
    RAISE NOTICE 'Dynamic Demo data created successfully for user: %', demo_user_id;
    
END $$;

-- =====================================================
-- GUEST USER (Read-only)
-- =====================================================
INSERT INTO users (email, username, password_hash, first_name, last_name) VALUES
('guest@financetracker.com', 'guest', '$2a$06$3GnNadFPI5DNH.wXgMd/HeqCluk/.qrjEGbl78Xqv00LTz368Z2Ym', 'Visitante', 'Demo');
