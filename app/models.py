from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field

class ExperienceItem(BaseModel):
    title: str = ""
    company: str = ""
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    current: bool = False
    description: str = ""

class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    year: str = ""
    details: str = ""

class ProjectItem(BaseModel):
    name: str = ""
    technologies: str = ""
    link: str = ""
    description: str = ""

class ResumeData(BaseModel):
    full_name: str = "Jane Doe"
    title: str = "Senior Software Engineer"
    email: str = "jane.doe@example.com"
    phone: str = "+1 (555) 019-2834"
    location: str = "San Francisco, CA"
    website: str = "https://janedoe.dev"
    summary: str = "Results-driven software engineer with 6+ years of expertise building distributed systems and high-impact web products."
    skills: List[str] = Field(default_factory=lambda: ["Python", "Flask", "FastAPI", "PostgreSQL", "Docker", "AWS", "TypeScript"])
    experience: List[ExperienceItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    template: str = "modern"
