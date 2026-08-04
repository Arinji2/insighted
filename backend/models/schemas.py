from pydantic import BaseModel, Field
from typing import List, Optional

class RawDoubt(BaseModel):
    id: str
    text: str
    student_id: Optional[str] = None

class MetadataDoubt(BaseModel):
    id: str
    text: str
    student_id: Optional[str] = None
    language: str
    subject: str
    grade: int
    keywords: List[str]
    english_translation: str

class EmbeddedDoubt(BaseModel):
    id: str
    text: str
    metadata: MetadataDoubt
    embedding: List[float]

class Cluster(BaseModel):
    id: str
    centroid: List[float]
    doubts: List[EmbeddedDoubt]

class Concept(BaseModel):
    id: str
    chapter: str
    title: Optional[str] = ""
    description: str
    keywords: List[str]
    misconceptions: List[str]
    learning_objectives: List[str]
    revision_suggestions: List[str]
    embedding: List[float] = []

class GroundedCluster(BaseModel):
    cluster: Cluster
    concepts: List[Concept]

class Insight(BaseModel):
    cluster_id: str
    title: str
    misconception: str
    root_cause_prerequisite: Optional[str] = None
    explanation: str
    confidence: float
    diagnostic_questions: List[str]
    revision_plan: List[str]

class RemedialWorksheet(BaseModel):
    cluster_id: str
    topic: str
    misconception: str
    questions: List[str]
    answers: List[str]

class PeerPairing(BaseModel):
    mentor_student_id: str
    struggling_student_id: str
    topic: str
    reason: str

class Summary(BaseModel):
    total_students: int
    total_doubts: int
    total_clusters: int
    average_confidence: float

class Dashboard(BaseModel):
    summary: Summary
    chapter_distribution: list
    misconception_distribution: list
    insights: List[Insight]
    peer_pairings: List[PeerPairing] = []
