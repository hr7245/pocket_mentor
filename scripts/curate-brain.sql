-- Run these queries in Supabase SQL Editor to review & approve user-generated Q&As into the shared brain

-- 1. View pending (unapproved) Q&As captured from real founder chats
select id, category_id, question, left(answer, 200) as answer_preview, created_at
from learned_brain
where is_approved = false
order by created_at desc
limit 50;

-- 2. Approve high-quality Q&As by ID (makes them live in RAG search for all founders)
-- update learned_brain set is_approved = true where id in (1, 2, 3);

-- 3. Delete noisy / low-value Q&As
-- delete from learned_brain where id in (4, 5);
