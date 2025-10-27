import requests
import sys
import json
from datetime import datetime

class PromptMarketplaceAPITester:
    def __init__(self, base_url="https://aiprompthub-6.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "status": "PASSED" if success else "FAILED",
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" - {response.text[:100]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration flow"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_email = f"test_user_{timestamp}@example.com"
        test_password = "TestPass123!"
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={"email": test_email, "password": test_password}
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            self.test_email = test_email
            return True
        return False

    def test_user_login(self):
        """Test user login"""
        if not hasattr(self, 'test_email'):
            self.log_test("User Login", False, "No test email available")
            return False
            
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": self.test_email, "password": "TestPass123!"}
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_get_current_user(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_update_profile(self):
        """Test profile update"""
        profile_data = {
            "username": "testuser123",
            "profilePicture": "https://example.com/avatar.jpg",
            "instagramUsername": "@testuser",
            "gender": "other"
        }
        
        success, response = self.run_test(
            "Update Profile",
            "PUT",
            "auth/profile",
            200,
            data=profile_data
        )
        return success

    def test_create_prompt(self):
        """Test prompt creation with multiple categories"""
        prompt_data = {
            "title": "Test AI Art Prompt",
            "content": "Create a beautiful landscape with mountains and rivers in watercolor style",
            "resultImage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
            "categories": ["Art", "Image", "General"]
        }
        
        success, response = self.run_test(
            "Create Prompt",
            "POST",
            "prompts",
            200,
            data=prompt_data
        )
        
        if success and 'id' in response:
            self.prompt_id = response['id']
            self.prompt_slug = response['slug']
            return True
        return False

    def test_get_all_prompts(self):
        """Test get all prompts"""
        success, response = self.run_test(
            "Get All Prompts",
            "GET",
            "prompts",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} prompts")
            return True
        return False

    def test_get_prompt_by_slug(self):
        """Test get prompt by slug"""
        if not hasattr(self, 'prompt_slug'):
            self.log_test("Get Prompt by Slug", False, "No prompt slug available")
            return False
            
        success, response = self.run_test(
            "Get Prompt by Slug",
            "GET",
            f"prompts/{self.prompt_slug}",
            200
        )
        return success

    def test_update_prompt_stats(self):
        """Test prompt stats update"""
        if not hasattr(self, 'prompt_id'):
            self.log_test("Update Prompt Stats", False, "No prompt ID available")
            return False
            
        stats_data = {
            "uses": 1,
            "likes": 1,
            "saved": 1
        }
        
        success, response = self.run_test(
            "Update Prompt Stats",
            "PUT",
            f"prompts/{self.prompt_id}/stats",
            200,
            data=stats_data
        )
        return success

    def test_unauthorized_access(self):
        """Test unauthorized access to protected endpoints"""
        # Temporarily remove token
        original_token = self.token
        self.token = None
        
        success, _ = self.run_test(
            "Unauthorized Access (should fail)",
            "GET",
            "auth/me",
            401
        )
        
        # Restore token
        self.token = original_token
        return success

    def test_get_categories(self):
        """Test get categories"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        
        if success and 'categories' in response:
            print(f"   Found categories: {response['categories']}")
            return True
        return False

    def test_image_upload(self):
        """Test image upload endpoint"""
        # Create a simple test image data
        import base64
        from io import BytesIO
        
        # Create minimal PNG data
        png_data = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
        
        # Test with multipart form data
        import requests
        url = f"{self.base_url}/upload/image"
        headers = {}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        files = {'file': ('test.png', BytesIO(png_data), 'image/png')}
        
        try:
            response = requests.post(url, files=files, headers=headers, timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                if 'image_url' in data:
                    self.log_test("Image Upload", True, f"Status: {response.status_code}")
                    return True
            
            self.log_test("Image Upload", False, f"Status: {response.status_code}")
            return False
            
        except Exception as e:
            self.log_test("Image Upload", False, f"Exception: {str(e)}")
            return False

    def test_max_categories_validation(self):
        """Test maximum categories validation"""
        prompt_data = {
            "title": "Test Max Categories",
            "content": "Testing maximum categories limit",
            "categories": ["Cat1", "Cat2", "Cat3", "Cat4", "Cat5", "Cat6"]  # 6 categories (max is 5)
        }
        
        success, response = self.run_test(
            "Max Categories Validation (should fail)",
            "POST",
            "prompts",
            400,
            data=prompt_data
        )
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Prompt Marketplace API Tests")
        print("=" * 50)
        
        # Test sequence
        tests = [
            self.test_user_registration,
            self.test_get_current_user,
            self.test_update_profile,
            self.test_user_login,
            self.test_image_upload,
            self.test_create_prompt,
            self.test_get_all_prompts,
            self.test_get_prompt_by_slug,
            self.test_update_prompt_stats,
            self.test_get_categories,
            self.test_max_categories_validation,
            self.test_unauthorized_access
        ]
        
        for test in tests:
            try:
                test()
            except Exception as e:
                self.log_test(test.__name__, False, f"Exception: {str(e)}")
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed")
            return 1

def main():
    tester = PromptMarketplaceAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())