# Mathematics Concept Inventory (MVP)

 **Purpose**

 This document is the planning blueprint for the NCERT Grounding knowledge base used in InsightED.

 It is **not** the final dataset.

 Each retrieval concept listed below will later become one JSON object in `concepts.json` following the agreed project schema.

 **Scope**
 - Subject: Mathematics
 - Curriculum: NCERT (CBSE)
 - Grades: 11 & 12
 - Purpose: Semantic retrieval for classroom doubt grounding

---

# ✅ Core MVP Chapters

## Class 11

### Limits and Derivatives
**Priority:** Highest  
**Estimated Dataset Entries:** 9–11

#### Retrieval Concepts
- Concept of a Limit (Intuitive)
- Left-Hand and Right-Hand Limits
- Existence of a Limit
- Algebra of Limits
- Indeterminate Forms (0/0, ∞/∞)
- Limits of Trigonometric Functions
- Limits of Polynomial/Rational Functions
- Derivative as Rate of Change
- Derivative as Slope of Tangent
- First Principles of Differentiation
- Standard Derivative Formulas

**Why Included**
- Richest misconception chapter in the syllabus.
- Gateway to all Class 12 Calculus.
- Excellent demonstration of fine-grained semantic retrieval.

---

### Trigonometric Functions
**Priority:** High  
**Estimated Dataset Entries:** 9–10

#### Retrieval Concepts
- Radian vs Degree Measure
- Trigonometric Ratios of Standard Angles
- Sign of Trigonometric Functions by Quadrant
- Trigonometric Identities (Pythagorean)
- Sum and Difference Formulas
- Multiple and Sub-multiple Angle Formulas
- General Solution of Trigonometric Equations
- Graphs of Trigonometric Functions
- Domain and Range of Trigonometric Functions

**Why Included**
- Extremely high doubt volume.
- Heavy CBSE/JEE weightage.
- Rich variety of semantic question patterns.

---

### Permutations and Combinations
**Priority:** High  
**Estimated Dataset Entries:** 8–9

#### Retrieval Concepts
- Fundamental Principle of Counting
- Factorial Notation
- Permutations (Distinct Objects)
- Permutations with Repetition
- Permutations with Restrictions
- Combinations
- Difference Between Permutation and Combination
- Circular Permutations
- Permutations of Non-Distinct Objects

**Why Included**
- One of the most common conceptual confusion areas.
- Strong demonstration of semantic clustering (nPr vs nCr).

---

### Probability (Class 11)
**Priority:** High  
**Estimated Dataset Entries:** 6–7

#### Retrieval Concepts
- Random Experiment and Sample Space
- Events (Simple, Compound, Mutually Exclusive)
- Axiomatic Probability
- Addition Theorem of Probability
- Probability of Complementary Events

**Why Included**
- Foundation for Class 12 Probability.
- Excellent language-based misconception patterns.

---

## Class 12

### Continuity and Differentiability
**Priority:** Highest  
**Estimated Dataset Entries:** 9–10

#### Retrieval Concepts
- Continuity at a Point
- Algebra of Continuous Functions
- Differentiability at a Point
- Relationship Between Continuity and Differentiability
- Chain Rule
- Derivatives of Implicit Functions
- Derivatives of Inverse Trigonometric Functions
- Logarithmic Differentiation
- Derivatives of Functions in Parametric Forms
- Second Order Derivative

**Why Included**
- Highest misconception density in Class 12.
- Natural continuation of Limits and Derivatives.

---

### Integrals
**Priority:** Highest  
**Estimated Dataset Entries:** 10–12

#### Retrieval Concepts
- Integration as Anti-derivative
- Integration by Substitution
- Integration by Partial Fractions
- Integration by Parts
- Integrals of Special Rational/Irrational Functions
- Definite Integral as Limit of a Sum
- Fundamental Theorem of Calculus
- Properties of Definite Integrals
- Evaluating Definite Integrals by Substitution

**Why Included**
- Largest conceptual doubt category in Class 12.
- Demonstrates highly granular retrieval.

---

### Probability (Class 12)
**Priority:** High  
**Estimated Dataset Entries:** 7–8

#### Retrieval Concepts
- Conditional Probability
- Multiplication Theorem
- Independent Events
- Bayes' Theorem
- Random Variables and Probability Distributions
- Mean and Variance of a Random Variable
- Bernoulli Trials and Binomial Distribution

**Why Included**
- Bayes' Theorem and conditional probability generate frequent doubts.
- Excellent cross-grade retrieval with Class 11 Probability.

---

# 🟡 Future Expansion

## Class 11
- Complex Numbers and Quadratic Equations
- Relations and Functions
- Binomial Theorem
- Sequences and Series
- Straight Lines
- Conic Sections
- Statistics

## Class 12
- Relations and Functions
- Applications of Derivatives
- Differential Equations
- Inverse Trigonometric Functions
- Matrices
- Determinants
- Applications of Integrals
- Vector Algebra
- Three-Dimensional Geometry

---

# ❌ Excluded from MVP

## Class 11
- Sets
- Linear Inequalities
- Introduction to Three-Dimensional Geometry

## Class 12
- Linear Programming

## Optional (Depending on NCERT Edition)
- Mathematical Reasoning

---

# Implementation Order

1. Limits and Derivatives (Class 11)
2. Continuity and Differentiability (Class 12)
3. Integrals (Class 12)
4. Permutations and Combinations (Class 11)
5. Trigonometric Functions (Class 11)
6. Probability (Class 11)
7. Probability (Class 12)

---

# Estimated Scope

| Item | Count |
|------|------:|
| Core MVP Chapters | 7 |
| Future Expansion Chapters | 16 |
| Excluded Chapters | 5 |
| Estimated Dataset Entries (MVP) | 58–67 |

---

# Implementation Notes

- Generate one chapter at a time.
- Review every JSON object against the official NCERT textbook.
- One retrieval concept should correspond to one dataset entry.
- Avoid duplicate concepts across chapters.
- Follow the agreed project JSON schema exactly.
- Leave the `embedding` field empty.
- Generate embeddings only after the dataset is finalized.