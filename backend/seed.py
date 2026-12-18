from app.database import Base, SessionLocal, engine
from app.models import Category, User, UserRole
from app.security import hash_password

ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "Admin@123"

USER_EMAIL = "user@example.com"
USER_PASSWORD = "User@123"

CATEGORIES = [
    ("Roads & Potholes", "Damaged roads, potholes and broken footpaths"),
    ("Water Supply", "Water shortage, leakage and contaminated water"),
    ("Electricity", "Power outages, faulty lines and damaged poles"),
    ("Waste Management", "Uncollected garbage and illegal dumping"),
    ("Drainage & Sewage", "Blocked drains, waterlogging and sewage overflow"),
    ("Street Lighting", "Broken or missing street lights"),
    ("Public Safety", "Unsafe areas, broken signals and hazards"),
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.email == ADMIN_EMAIL).first():
            db.add(
                User(
                    full_name="System Admin",
                    email=ADMIN_EMAIL,
                    hashed_password=hash_password(ADMIN_PASSWORD),
                    role=UserRole.admin,
                )
            )
            print("Admin user created")

        if not db.query(User).filter(User.email == USER_EMAIL).first():
            db.add(
                User(
                    full_name="Demo User",
                    email=USER_EMAIL,
                    hashed_password=hash_password(USER_PASSWORD),
                    role=UserRole.user,
                )
            )
            print("Demo user created")

        for name, description in CATEGORIES:
            if not db.query(Category).filter(Category.name == name).first():
                db.add(Category(name=name, description=description))
                print(f"Category created: {name}")

        db.commit()
        print("Seeding finished")
    finally:
        db.close()


if __name__ == "__main__":
    seed()