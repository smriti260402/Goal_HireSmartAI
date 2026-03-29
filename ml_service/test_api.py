import urllib.request
import json

url = "http://127.0.0.1:5000/rank"
payload = {
    "job_description": "We need a Python Developer with 4 years of experience using Django and REST APIs.",
    "resumes": [
        "Highly skilled Python Developer with 4 years experience in REST APIs and Django.",
        "Sales executive with 3 years experience in B2B tech sales.",
        "Backend engineer with Python, Django, AWS, and 3 yrs of experience in microservices."
    ]
}

data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})

try:
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode())
        print(f"Status: {response.status}\n")
        print(json.dumps(result, indent=2))
except Exception as e:
    print(f"Error: {e}")
