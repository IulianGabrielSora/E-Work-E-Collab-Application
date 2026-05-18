from helpers import create_user

def init():
    create_user("admin", "admin123", role="admin")

if __name__ == "__main__":
    init()