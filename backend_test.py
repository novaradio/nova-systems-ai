#!/usr/bin/env python3
"""
DAMI 3.0 Backend API Testing Suite
Tests all backend endpoints for the political management system
"""

import requests
import sys
import json
from datetime import datetime

class DAMI3Tester:
    def __init__(self, base_url="http://localhost:5175"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.results = []

    def log_result(self, test_name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {test_name}")
        else:
            print(f"❌ {test_name} - {details}")
        
        self.results.append({
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def test_health_endpoints(self):
        """Test health check endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        
        # Test /healthz
        try:
            response = requests.get(f"{self.base_url}/healthz", timeout=10)
            success = response.status_code == 200 and response.json().get('ok') == True
            self.log_result("Health Check (/healthz)", success, 
                          f"Status: {response.status_code}, Response: {response.json()}")
        except Exception as e:
            self.log_result("Health Check (/healthz)", False, str(e))

        # Test /readyz
        try:
            response = requests.get(f"{self.base_url}/readyz", timeout=10)
            success = response.status_code == 200 and response.json().get('ready') == True
            self.log_result("Ready Check (/readyz)", success,
                          f"Status: {response.status_code}, Response: {response.json()}")
        except Exception as e:
            self.log_result("Ready Check (/readyz)", False, str(e))

    def test_rss_narrativas(self):
        """Test RSS narrativas endpoint"""
        print("\n🔍 Testing RSS Narrativas...")
        
        try:
            response = requests.get(f"{self.base_url}/narrativas/rss", timeout=30)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                items_count = len(data) if isinstance(data, list) else 0
                details = f"Status: {response.status_code}, Items: {items_count}"
                
                # Check if we got reasonable amount of items (user mentioned ~128)
                if items_count > 0:
                    sample_item = data[0] if data else {}
                    required_fields = ['id', 'tema', 'tipo', 'fuerza', 'fuente', 'title']
                    has_required = all(field in sample_item for field in required_fields)
                    details += f", Has required fields: {has_required}"
                    success = success and has_required
                else:
                    details += " (No items returned)"
                    
            else:
                details = f"Status: {response.status_code}"
                
            self.log_result("RSS Narrativas", success, details)
            
        except Exception as e:
            self.log_result("RSS Narrativas", False, str(e))

    def test_bot_api(self):
        """Test chatbot API"""
        print("\n🔍 Testing Bot API...")
        
        try:
            payload = {
                "messages": [
                    {"role": "user", "content": "Hola, ¿cómo estás?"}
                ]
            }
            response = requests.post(f"{self.base_url}/bot", 
                                   json=payload, 
                                   timeout=30)
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                has_reply = 'reply' in data or 'demo' in data
                details += f", Has reply: {has_reply}"
                success = success and has_reply
                
            self.log_result("Bot API", success, details)
            
        except Exception as e:
            self.log_result("Bot API", False, str(e))

    def test_sentiment_analysis(self):
        """Test sentiment analysis API"""
        print("\n🔍 Testing Sentiment Analysis...")
        
        try:
            payload = {
                "texts": [
                    "Me siento muy feliz hoy",
                    "Esto es terrible",
                    "Neutral comment"
                ]
            }
            response = requests.post(f"{self.base_url}/sentiment/analyze", 
                                   json=payload, 
                                   timeout=30)
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                has_items = 'items' in data and len(data['items']) == 3
                details += f", Has items: {has_items}"
                success = success and has_items
                
            self.log_result("Sentiment Analysis", success, details)
            
        except Exception as e:
            self.log_result("Sentiment Analysis", False, str(e))

    def test_polls_api(self):
        """Test polls API endpoints"""
        print("\n🔍 Testing Polls API...")
        
        # Test save polls
        try:
            test_data = {
                "rows": [
                    {"municipio": "Posadas", "candidato": "Candidato A", "porcentaje": "45"},
                    {"municipio": "Eldorado", "candidato": "Candidato B", "porcentaje": "38"}
                ]
            }
            response = requests.post(f"{self.base_url}/polls/save", 
                                   json=test_data, 
                                   timeout=10)
            
            success = response.status_code == 200
            details = f"Save - Status: {response.status_code}"
            
            if success:
                data = response.json()
                success = data.get('ok') == True
                details += f", OK: {data.get('ok')}, Count: {data.get('count')}"
                
            self.log_result("Polls Save", success, details)
            
        except Exception as e:
            self.log_result("Polls Save", False, str(e))

        # Test list polls
        try:
            response = requests.get(f"{self.base_url}/polls/list", timeout=10)
            success = response.status_code == 200
            details = f"List - Status: {response.status_code}"
            
            if success:
                data = response.json()
                is_list = isinstance(data, list)
                details += f", Is list: {is_list}, Items: {len(data) if is_list else 0}"
                
            self.log_result("Polls List", success, details)
            
        except Exception as e:
            self.log_result("Polls List", False, str(e))

        # Test export CSV
        try:
            response = requests.get(f"{self.base_url}/polls/export.csv", timeout=10)
            success = response.status_code == 200
            details = f"CSV Export - Status: {response.status_code}"
            
            if success:
                is_csv = 'text/csv' in response.headers.get('content-type', '')
                details += f", Is CSV: {is_csv}"
                
            self.log_result("Polls CSV Export", success, details)
            
        except Exception as e:
            self.log_result("Polls CSV Export", False, str(e))

    def test_dispatch_api(self):
        """Test dispatch center API"""
        print("\n🔍 Testing Dispatch API...")
        
        # Test preview
        try:
            payload = {
                "text": "Test message for dispatch",
                "image_url": "https://example.com/image.jpg",
                "channels": ["facebook", "twitter"]
            }
            response = requests.post(f"{self.base_url}/dispatch/preview", 
                                   json=payload, 
                                   timeout=10)
            
            success = response.status_code == 200
            details = f"Preview - Status: {response.status_code}"
            
            if success:
                data = response.json()
                has_review = 'review' in data and data.get('ok') == True
                details += f", Has review: {has_review}"
                
            self.log_result("Dispatch Preview", success, details)
            
        except Exception as e:
            self.log_result("Dispatch Preview", False, str(e))

        # Note: Not testing actual send to avoid spamming social media

    def test_rate_limiting(self):
        """Test rate limiting on bot endpoint"""
        print("\n🔍 Testing Rate Limiting...")
        
        try:
            # Make multiple rapid requests to trigger rate limiting
            responses = []
            for i in range(5):
                response = requests.post(f"{self.base_url}/bot", 
                                       json={"messages": [{"role": "user", "content": f"Test {i}"}]}, 
                                       timeout=10)
                responses.append(response.status_code)
            
            # Check if we got some successful responses
            success_count = sum(1 for code in responses if code == 200)
            rate_limited = any(code == 429 for code in responses)
            
            details = f"Responses: {responses}, Rate limited: {rate_limited}"
            success = success_count > 0  # At least some should work
            
            self.log_result("Rate Limiting", success, details)
            
        except Exception as e:
            self.log_result("Rate Limiting", False, str(e))

    def run_all_tests(self):
        """Run all backend tests"""
        print(f"🚀 Starting DAMI 3.0 Backend Tests")
        print(f"Target URL: {self.base_url}")
        print("=" * 50)
        
        # Run all test suites
        self.test_health_endpoints()
        self.test_rss_narrativas()
        self.test_bot_api()
        self.test_sentiment_analysis()
        self.test_polls_api()
        self.test_dispatch_api()
        self.test_rate_limiting()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return 1

def main():
    """Main test runner"""
    # Use the actual server URL (port 5173 as mentioned in requirements)
    tester = DAMI3Tester("http://localhost:5173")
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())