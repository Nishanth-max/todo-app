# main.py
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import models, schema
from database import SessionLocal, init_db
from fastapi.middleware.cors import CORSMiddleware

# Create DB tables (safe to run every start)
init_db()

app = FastAPI(title="Todo API - FastAPI + PostgreSQL")

# Allow React dev server (change if you deploy)
origins = ["http://localhost:3000", "http://127.0.0.1:8000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# CRUD endpoints
@app.post("/todos/", response_model=schema.Todo)
def create_todo(payload: schema.TodoCreate, db: Session = Depends(get_db)):
    todo = models.Todo(title=payload.title, description=payload.description, completed=payload.completed)
    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo

@app.get("/todos/", response_model=list[schema.Todo])
def read_todos(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Todo).order_by(models.Todo.id.desc()).offset(skip).limit(limit).all()

@app.get("/todos/{todo_id}", response_model=schema.Todo)
def read_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo

@app.put("/todos/{todo_id}", response_model=schema.Todo)
def update_todo(todo_id: int, payload: schema.TodoUpdate, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    # Update fields if provided
    if payload.title is not None:
        todo.title = payload.title
    if payload.description is not None:
        todo.description = payload.description
    if payload.completed is not None:
        todo.completed = payload.completed
    db.commit()
    db.refresh(todo)
    return todo

@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    db.delete(todo)
    db.commit()
    return
