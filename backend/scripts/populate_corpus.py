"""
Script to populate the vector database with corpus data for plagiarism detection.
Run once before starting the server:
    cd backend
    python -m scripts.populate_corpus
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from sentence_transformers import SentenceTransformer
from core.vector_search import VectorSearch
from config import settings

CORPUS = [
    # ── Machine Learning ──────────────────────────────────────────────────────
    {'text': 'Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed.', 'url': 'https://wikipedia.org/wiki/Machine_learning'},
    {'text': 'Machine learning algorithms use statistical techniques to give computers the ability to learn from data.', 'url': 'https://wikipedia.org/wiki/Machine_learning'},
    {'text': 'Supervised learning algorithms build a model from labeled training data to make predictions on unseen data.', 'url': 'https://wikipedia.org/wiki/Supervised_learning'},
    {'text': 'Unsupervised learning finds hidden patterns or intrinsic structures in unlabeled input data.', 'url': 'https://wikipedia.org/wiki/Unsupervised_learning'},
    {'text': 'Deep learning uses neural networks with many layers to learn representations of data with multiple levels of abstraction.', 'url': 'https://wikipedia.org/wiki/Deep_learning'},
    {'text': 'Overfitting occurs when a model learns the training data too well, including noise, and performs poorly on new data.', 'url': 'https://wikipedia.org/wiki/Overfitting'},
    {'text': 'Gradient descent is an optimization algorithm used to minimize the loss function by iteratively moving in the direction of steepest descent.', 'url': 'https://wikipedia.org/wiki/Gradient_descent'},
    {'text': 'Convolutional neural networks are designed to process structured grid data such as images using convolutional layers.', 'url': 'https://arxiv.org/abs/1511.08458'},
    {'text': 'Transfer learning allows a model trained on one task to be reused as the starting point for a model on a different task.', 'url': 'https://arxiv.org/abs/1808.01974'},
    {'text': 'Reinforcement learning is a type of machine learning where an agent learns to make decisions by receiving rewards or penalties.', 'url': 'https://wikipedia.org/wiki/Reinforcement_learning'},
    {'text': 'Random forests are an ensemble learning method that constructs multiple decision trees during training.', 'url': 'https://wikipedia.org/wiki/Random_forest'},
    {'text': 'Support vector machines find the hyperplane that best separates classes in a high-dimensional feature space.', 'url': 'https://wikipedia.org/wiki/Support_vector_machine'},
    {'text': 'Recurrent neural networks are designed to recognize patterns in sequences of data such as text, genomes, and time series.', 'url': 'https://wikipedia.org/wiki/Recurrent_neural_network'},
    {'text': 'Backpropagation is the algorithm used to calculate gradients of the loss function with respect to the weights of a neural network.', 'url': 'https://wikipedia.oxiv.org/abs/1301.3781'},
    {'text': 'Sentiment analysis is the use of natural language processing to identify and extract subjective information from text.', 'url': 'https://wikipedia.org/wiki/Sentiment_analysis'},
    {'text': 'Named entity recognition is a subtask of information extraction that seeks to locate and classify named entities in text.', 'url': 'https://wikipedia.org/wiki/Named-entity_recognition'},

    # Data Science
    {'text': 'Data preprocessing is a crucial step in the machine learning pipeline that involves cleaning and transforming raw data.', 'url': 'https://wikipedia.org/wiki/Data_preprocessing'},
    {'text': 'Feature engineering is the process of using domain knowledge to create features that make machine learning algorithms work better.', 'url': 'https://wikipedia.org/wiki/Feature_engineering'},
    {'text': 'Cross-validation is a technique for evaluating machine learning models by training on a subset of data and testing on the remaining data.', 'url': 'https://wikipedia.org/wiki/Cross-validation'},
    {'text': 'Principal component analysis is a dimensionality reduction technique that transforms data into a set of orthogonal components.', 'url': 'https://wikipedia.org/wiki/Principal_component_analysis'},

    # Computer Science
    {'text': 'An algorithm is a finite sequence of well-defined instructions used to solve a problem or perform a computation.', 'url': 'https://wikipedia.org/wiki/Algorithm'},
    {'text': 'Object-oriented programming is a programming paradigm based on the concept of objects which contain data and code.', 'url': 'https://wikipedia.org/wiki/Object-oriented_programming'},
    {'text': 'A database is an organized collection of structured information or data stored electronically in a computer system.', 'url': 'https://wikipedia.org/wiki/Database'},
    {'text': 'Cloud computing is the on-demand availability of computer system resources, especially data storage and computing power.', 'url': 'https://wikipedia.org/wiki/Cloud_computing'},
    {'text': 'Cybersecurity is the practice of protecting systems, networks, and programs from digital attacks and unauthorized access.', 'url': 'https://wikipedia.org/wiki/Computer_security'},

    # General Academic
    {'text': 'The scientific method is an empirical method of acquiring knowledge that has characterized the development of science.', 'url': 'https://wikipedia.org/wiki/Scientific_method'},
    {'text': 'Plagiarism is the representation of another author\'s language, thoughts, ideas, or expressions as one\'s own original work.', 'url': 'https://wikipedia.org/wiki/Plagiarism'},
    {'text': 'Peer review is the evaluation of work by one or more people with similar competencies as the producers of the work.', 'url': 'https://wikipedia.org/wiki/Peer_review'},
    {'text': 'A literature review is a comprehensive summary of previous research on a topic that evaluates, classifies, and compares prior research.', 'url': 'https://wikipedia.org/wiki/Literature_review'},
]


def populate_corpus():
    print(f"Loading SBERT model: {settings.SBERT_MODEL}")
    model = SentenceTransformer(settings.SBERT_MODEL)

    print("Initializing vector search (persistent)...")
    vector_search = VectorSearch(use_faiss=False)

    existing = vector_search.corpus_count()
    print(f"Existing corpus size: {existing} documents")

    texts = [item['text'] for item in CORPUS]
    metadatas = [{'url': item['url']} for item in CORPUS]

    print(f"Encoding {len(texts)} documents...")
    embeddings = model.encode(texts, show_progress_bar=True)

    print("Upserting into persistent ChromaDB...")
    vector_search.add_to_corpus(texts, embeddings, metadatas)

    final_count = vector_search.corpus_count()
    print(f"Corpus now contains {final_count} documents.")
    print("Done! You can now start the server.")


if __name__ == "__main__":
    populate_corpus()
