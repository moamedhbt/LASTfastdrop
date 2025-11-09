#!/bin/bash

# FastDrop Backend Connectivity Test
# This script tests connection to your cloud services

echo "🔍 FastDrop Backend Services Test"
echo "================================="
echo ""

# Test Supabase connection
echo "🔗 Testing Supabase connection..."
curl -s -o /dev/null -w "Status: %{http_code}" \
  "https://lophnabihtnzyashupmz.supabase.co/rest/v1/" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvcGhuYWJpaHRuenlhc2h1cG16Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNzY5ODYsImV4cCI6MjA3Nzk1Mjk4Nn0.7-Go1pF0wpvU7MbYmM2qdYQO4zOC1hDh_kHXqRcj1k4"

echo ""
echo ""

# Test Firebase connection
echo "🔥 Testing Firebase connection..."
curl -s -o /dev/null -w "Status: %{http_code}" \
  "https://fastdrop-b6248.firebaseapp.com"

echo ""
echo ""

# Test local development server (after npm start)
echo "💻 To test your local app:"
echo "1. Run: npm start"
echo "2. Open: http://localhost:5173"
echo "3. Check browser console for any errors"
echo ""

echo "✅ Test complete! All services should return status 200."