import pandas as pd
import random

def generate_mock_data(n_samples=200):
    job_descriptions = [
        "Looking for a Python Developer with 3+ years of experience in Django, Flask, and REST APIs.",
        "Need a Data Scientist skilled in Machine Learning, Python, scikit-learn, and Pandas. 2 years experience.",
        "Frontend Developer needed. React, Redux, TailwindCSS, Javascript. 4 years of experience.",
        "Backend Engineer with Node.js, Express, MongoDB, and TypeScript. 5 years experience required."
    ]
    
    # Resumes that would match various JDs
    relevant_resumes_python = [
        "Highly motivated Python Developer. 4 years of experience building REST APIs with Flask and Django.",
        "Backend engineer with Python, Django, AWS, and 3 yrs of experience in microservices.",
        "Python enthusiast with 5 years experience. Built multiple Flask applications and RESTful services."
    ]
    relevant_resumes_ds = [
        "Data Scientist. 2 years experience using Python, scikit-learn, Pandas, and TensorFLow for Machine Learning.",
        "Machine Learning engineer with 3 years experience. Proficient in Pandas, scikit-learn, Python.",
        "Data Analyst transitioning to Data Scientist. 2 years experience in Python, ML algorithms, and scikit-learn."
    ]
    relevant_resumes_frontend = [
        "Frontend Developer with 5 years experience in React, Javascript, TailwindCSS, and Redux.",
        "Expert in React and Javascript. 4 yrs experience building UI with TailwindCSS and Redux state management.",
        "Frontend engineer. 6 years experience. Specializes in React, TailwindCSS, HTML, CSS, Javascript."
    ]
    relevant_resumes_node = [
        "Node.js Developer with 5 years experience in Express and MongoDB. Strong in TypeScript.",
        "Backend Developer. 6 years experience. Expert in Node.js, Express, MongoDB, REST APIs, and TypeScript.",
        "TypeScript and Node.js backend engineer with 5 years of professional experience using Express and MongoDB."
    ]
    
    irrelevant_resumes = [
        "Project Manager with 10 years experience in Agile, Scrum, and JIRA.",
        "HR personnel. 5 years experience in recruitment and employee relations.",
        "Graphic Designer. 3 years experience with Adobe Creative Suite, Photoshop, Illustrator.",
        "Civil Engineer with AutoCAD experience. 2 years experience in construction management.",
        "Accountant. 7 years experience in payroll, Excel, and financial reporting.",
        "Sales executive with 4 years experience in B2B tech sales and CRM."
    ]
    
    data = []
    
    for _ in range(n_samples):
        jd_idx = random.randint(0, 3)
        jd = job_descriptions[jd_idx]
        
        is_relevant = random.choice([0, 1])
        if is_relevant:
            if jd_idx == 0:
                res = random.choice(relevant_resumes_python)
            elif jd_idx == 1:
                res = random.choice(relevant_resumes_ds)
            elif jd_idx == 2:
                res = random.choice(relevant_resumes_frontend)
            else:
                res = random.choice(relevant_resumes_node)
        else:
            res = random.choice(irrelevant_resumes)
            
        data.append({
            'job_description': jd,
            'resume': res,
            'label': is_relevant
        })
        
    df = pd.DataFrame(data)
    df.drop_duplicates(inplace=True)
    df.to_csv('resume_dataset.csv', index=False)
    print(f"Generated {len(df)} unique records and saved to resume_dataset.csv")

if __name__ == '__main__':
    generate_mock_data()
