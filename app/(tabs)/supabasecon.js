import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://szunjglvnoirdtwjsmfk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN6dW5qZ2x2bm9pcmR0d2pzbWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwMTY4NzUsImV4cCI6MjA5MTU5Mjg3NX0.hrBSn4zZLK3a5Ltvdj8OiTUz20X4cJwmHAO_M9pq1JI'
export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);