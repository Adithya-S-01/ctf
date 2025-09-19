# Performance monitoring and scaling script
import requests
import time
import threading
from concurrent.futures import ThreadPoolExecutor

def test_endpoint(url, endpoint_name):
    """Test a single endpoint"""
    try:
        start_time = time.time()
        response = requests.get(url, timeout=10)
        end_time = time.time()
        
        return {
            'endpoint': endpoint_name,
            'status_code': response.status_code,
            'response_time': end_time - start_time,
            'success': response.status_code == 200
        }
    except Exception as e:
        return {
            'endpoint': endpoint_name,
            'status_code': None,
            'response_time': None,
            'success': False,
            'error': str(e)
        }

def load_test(urls, concurrent_users=50, duration=60):
    """Simulate load testing with concurrent users"""
    print(f"Starting load test with {concurrent_users} concurrent users for {duration} seconds...")
    
    results = []
    start_time = time.time()
    
    def user_simulation():
        while time.time() - start_time < duration:
            for url_info in urls:
                result = test_endpoint(url_info['url'], url_info['name'])
                results.append(result)
                time.sleep(1)  # 1 second between requests per user
    
    # Start concurrent user simulations
    with ThreadPoolExecutor(max_workers=concurrent_users) as executor:
        futures = [executor.submit(user_simulation) for _ in range(concurrent_users)]
        
        # Wait for all to complete
        for future in futures:
            future.result()
    
    # Analyze results
    analyze_results(results)

def analyze_results(results):
    """Analyze load test results"""
    if not results:
        print("No results to analyze")
        return
    
    successful_requests = [r for r in results if r['success']]
    failed_requests = [r for r in results if not r['success']]
    
    total_requests = len(results)
    success_rate = len(successful_requests) / total_requests * 100
    
    if successful_requests:
        avg_response_time = sum(r['response_time'] for r in successful_requests) / len(successful_requests)
        max_response_time = max(r['response_time'] for r in successful_requests)
        min_response_time = min(r['response_time'] for r in successful_requests)
    else:
        avg_response_time = max_response_time = min_response_time = 0
    
    print(f"\n=== LOAD TEST RESULTS ===")
    print(f"Total Requests: {total_requests}")
    print(f"Successful Requests: {len(successful_requests)} ({success_rate:.2f}%)")
    print(f"Failed Requests: {len(failed_requests)}")
    print(f"Average Response Time: {avg_response_time:.3f}s")
    print(f"Min Response Time: {min_response_time:.3f}s")
    print(f"Max Response Time: {max_response_time:.3f}s")
    
    if failed_requests:
        print(f"\nFAILED ENDPOINTS:")
        for req in failed_requests[:5]:  # Show first 5 failures
            print(f"- {req['endpoint']}: {req.get('error', 'Unknown error')}")

if __name__ == "__main__":
    # Update these URLs with your actual deployment URLs
    urls_to_test = [
        {'name': 'Frontend', 'url': 'https://your-ctf-frontend.vercel.app'},
        {'name': 'Backend API', 'url': 'https://your-backend.railway.app/api/map-data'},
        {'name': 'Web Challenge', 'url': 'https://your-web-challenge.railway.app'},
        {'name': 'Ping Challenge', 'url': 'https://your-ping-challenge.railway.app'},
        {'name': 'Cookie Challenge', 'url': 'https://your-cookie-challenge.railway.app'}
    ]
    
    # Run load test
    load_test(urls_to_test, concurrent_users=50, duration=120)