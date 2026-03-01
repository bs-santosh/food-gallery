#!/usr/bin/env python3

import requests
import sys
import json
import base64
import time
from datetime import datetime

class AaharaAPITester:
    def __init__(self, base_url="https://4db7d730-9818-45a5-8ccf-5579d1c89ae9.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.test_photo_id = None
        self.test_schedule_id = None
        self.test_custom_food_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
            self.failed_tests.append({"name": name, "details": details})

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        
        # Set default headers
        test_headers = {'Content-Type': 'application/json'}
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        # Override with custom headers if provided
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            try:
                response_data = response.json()
            except:
                response_data = {}

            if success:
                self.log_test(name, True)
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}")

            return success, response_data, response.status_code

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}, 0

    def get_test_image_base64(self):
        """Generate a simple test image in base64 format"""
        # Create a simple 100x100 PNG with some pattern (not solid color)
        try:
            # Simple base64 encoded test image with actual content
            # This is a small JPEG with some visual content (not blank)
            test_image_b64 = "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAyADIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA//9k="
            return test_image_b64
        except Exception as e:
            print(f"Error creating test image: {e}")
            return None

    def test_health_check(self):
        """Test health check endpoint"""
        success, data, _ = self.run_test("Health Check", "GET", "/api/health", 200)
        return success and data.get('status') == 'ok'

    def test_user_registration(self):
        """Test user registration"""
        test_user_data = {
            "name": f"Test User {int(time.time())}",
            "email": f"test{int(time.time())}@example.com",
            "password": "TestPass123!"
        }
        
        success, data, _ = self.run_test("User Registration", "POST", "/api/auth/register", 200, test_user_data)
        
        if success and 'token' in data:
            self.token = data['token']
            self.user_id = data['user']['user_id']
            return True
        return False

    def test_user_login(self):
        """Test login with existing user"""
        # Create a test user first
        test_user_data = {
            "name": f"Login Test User {int(time.time())}",
            "email": f"logintest{int(time.time())}@example.com",
            "password": "TestPass123!"
        }
        
        # Register first
        reg_success, reg_data, _ = self.run_test("User Registration for Login Test", "POST", "/api/auth/register", 200, test_user_data)
        
        if not reg_success:
            return False
        
        # Now test login
        login_data = {
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        }
        
        login_success, login_response, _ = self.run_test("User Login", "POST", "/api/auth/login", 200, login_data)
        return login_success and 'token' in login_response

    def test_social_login(self):
        """Test social login stub"""
        social_data = {
            "provider": "google",
            "token": "test-token",
            "name": "Test User",
            "email": f"social{int(time.time())}@example.com"
        }
        
        success, data, _ = self.run_test("Social Login", "POST", "/api/auth/social-login", 200, social_data)
        return success and 'token' in data

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.token:
            self.log_test("Get Current User", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Get Current User", "GET", "/api/auth/me", 200)
        return success and 'user_id' in data

    def test_photo_upload(self):
        """Test photo upload"""
        if not self.token:
            self.log_test("Photo Upload", False, "No auth token available")
            return False
            
        test_image = self.get_test_image_base64()
        if not test_image:
            self.log_test("Photo Upload", False, "Could not create test image")
            return False
            
        photo_data = {"image": test_image}
        success, data, _ = self.run_test("Photo Upload", "POST", "/api/photos/upload", 200, photo_data)
        
        if success and 'photo_id' in data:
            self.test_photo_id = data['photo_id']
            return True
        return False

    def test_get_photos(self):
        """Test getting user's photos"""
        if not self.token:
            self.log_test("Get Photos", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Get Photos", "GET", "/api/photos", 200)
        return success and isinstance(data, list)

    def test_photo_analysis(self):
        """Test photo analysis with AI"""
        if not self.token or not self.test_photo_id:
            self.log_test("Photo Analysis", False, "No auth token or photo ID available")
            return False
        
        print("  Starting AI analysis (may take a few seconds)...")
        success, data, _ = self.run_test("Photo Analysis", "POST", f"/api/photos/{self.test_photo_id}/analyze", 200)
        
        if success and 'tags' in data:
            print(f"  Analysis completed with {len(data['tags'])} food items detected")
            return True
        return False

    def test_update_photo_tags(self):
        """Test updating photo tags"""
        if not self.token or not self.test_photo_id:
            self.log_test("Update Photo Tags", False, "No auth token or photo ID available")
            return False
            
        test_tags = [
            {
                "name": "Test Food Item",
                "description": "A test food item for validation",
                "calories": 100,
                "protein": 10,
                "carbs": 15,
                "fat": 5,
                "fiber": 2
            }
        ]
        
        tag_data = {"tags": test_tags}
        success, data, _ = self.run_test("Update Photo Tags", "PUT", f"/api/photos/{self.test_photo_id}/tags", 200, tag_data)
        return success

    def test_delete_photo(self):
        """Test photo deletion"""
        if not self.token or not self.test_photo_id:
            self.log_test("Delete Photo", False, "No auth token or photo ID available")
            return False
            
        success, data, _ = self.run_test("Delete Photo", "DELETE", f"/api/photos/{self.test_photo_id}", 200)
        return success

    def test_create_schedule(self):
        """Test creating a meal schedule"""
        if not self.token:
            self.log_test("Create Schedule", False, "No auth token available")
            return False
            
        schedule_data = {
            "meal_type": "breakfast",
            "time": "08:00",
            "days": ["Monday", "Tuesday", "Wednesday"],
            "reminder_enabled": True
        }
        
        success, data, _ = self.run_test("Create Schedule", "POST", "/api/schedules", 200, schedule_data)
        
        if success and 'schedule_id' in data:
            self.test_schedule_id = data['schedule_id']
            return True
        return False

    def test_get_schedules(self):
        """Test getting user's schedules"""
        if not self.token:
            self.log_test("Get Schedules", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Get Schedules", "GET", "/api/schedules", 200)
        return success and isinstance(data, list)

    def test_delete_schedule(self):
        """Test schedule deletion"""
        if not self.token or not self.test_schedule_id:
            self.log_test("Delete Schedule", False, "No auth token or schedule ID available")
            return False
            
        success, data, _ = self.run_test("Delete Schedule", "DELETE", f"/api/schedules/{self.test_schedule_id}", 200)
        return success

    def test_get_rewards(self):
        """Test getting rewards"""
        if not self.token:
            self.log_test("Get Rewards", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Get Rewards", "GET", "/api/rewards", 200)
        return success and 'total_points' in data and 'history' in data

    def test_daily_tracking(self):
        """Test daily tracking endpoint"""
        if not self.token:
            self.log_test("Daily Tracking", False, "No auth token available")
            return False
            
        today_date = "2026-01-01"
        success, data, _ = self.run_test("Daily Tracking", "GET", f"/api/tracking/daily?date={today_date}", 200)
        return success and 'date' in data and 'calories' in data

    def test_update_goals(self):
        """Test updating daily goals"""
        if not self.token:
            self.log_test("Update Goals", False, "No auth token available")
            return False
            
        goals_data = {
            "daily_calorie_goal": 2500,
            "daily_protein_goal": 60
        }
        
        success, data, _ = self.run_test("Update Goals", "PUT", "/api/tracking/goals", 200, goals_data)
        return success and 'daily_calorie_goal' in data

    def test_trends(self):
        """Test trends endpoint"""
        if not self.token:
            self.log_test("Trends", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Trends", "GET", "/api/tracking/trends?period=week", 200)
        return success and 'data' in data and 'period' in data

    def test_food_search(self):
        """Test food search endpoint"""
        if not self.token:
            self.log_test("Food Search", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Food Search", "GET", "/api/foods/search?q=chicken", 200)
        return success and 'usda' in data and 'custom' in data

    def test_get_custom_foods(self):
        """Test getting custom foods list"""
        if not self.token:
            self.log_test("Get Custom Foods", False, "No auth token available")
            return False
            
        success, data, _ = self.run_test("Get Custom Foods", "GET", "/api/foods/custom", 200)
        return success and isinstance(data, list)

    def test_add_custom_food(self):
        """Test adding custom food"""
        if not self.token:
            self.log_test("Add Custom Food", False, "No auth token available")
            return False
            
        food_data = {
            "name": "Test Food Item",
            "description": "A test custom food item",
            "calories": 100,
            "protein": 10,
            "carbs": 20,
            "fat": 5,
            "fiber": 3,
            "serving_size": "100g",
            "category": "test"
        }
        
        success, data, _ = self.run_test("Add Custom Food", "POST", "/api/foods/custom", 200, food_data)
        
        if success and 'food_id' in data:
            self.test_custom_food_id = data['food_id']
            return True
        return False

    def test_update_profile(self):
        """Test updating user profile"""
        if not self.token:
            self.log_test("Update Profile", False, "No auth token available")
            return False
            
        profile_data = {
            "name": f"Updated Test User {int(time.time())}"
        }
        
        success, data, _ = self.run_test("Update Profile", "PUT", "/api/profile", 200, profile_data)
        return success and 'name' in data

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Aahara API Testing")
        print(f"🔗 Testing API at: {self.base_url}")
        print("-" * 60)

        # Test health check first
        if not self.test_health_check():
            print("❌ Health check failed, stopping tests")
            return False

        # Test authentication
        if not self.test_user_registration():
            print("❌ User registration failed, stopping tests")
            return False

        self.test_user_login()
        self.test_social_login()
        self.test_get_current_user()

        # Test photo workflow
        if self.test_photo_upload():
            self.test_get_photos()
            # AI analysis may take time, so we test it separately
            self.test_photo_analysis()
            self.test_update_photo_tags()
            # Don't delete photo immediately, keep it for further tests
        
        # Test schedule workflow
        if self.test_create_schedule():
            self.test_get_schedules()
            self.test_delete_schedule()

        # Test rewards and profile
        self.test_get_rewards()
        self.test_update_profile()
        
        # Test tracking and goals
        self.test_daily_tracking()
        self.test_update_goals()
        self.test_trends()
        
        # Test food search and custom foods
        self.test_food_search()
        self.test_get_custom_foods()
        self.test_add_custom_food()
        
        # Clean up - delete test photo at the end
        if self.test_photo_id:
            self.test_delete_photo()

        return True

    def print_summary(self):
        """Print test summary"""
        print("-" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  • {test['name']}: {test['details']}")
        else:
            print("🎉 All tests passed!")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run


def main():
    tester = NocturnalNourishmentAPITester()
    
    try:
        tester.run_all_tests()
        all_passed = tester.print_summary()
        return 0 if all_passed else 1
    except KeyboardInterrupt:
        print("\n⚠️ Testing interrupted by user")
        return 1
    except Exception as e:
        print(f"\n💥 Unexpected error: {str(e)}")
        return 1


if __name__ == "__main__":
    sys.exit(main())