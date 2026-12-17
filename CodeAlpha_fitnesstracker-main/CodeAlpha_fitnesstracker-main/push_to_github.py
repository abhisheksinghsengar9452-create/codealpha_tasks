import sys
import getpass
import dulwich.porcelain as porcelain

def push_to_github():
    print("=" * 60)
    print("  FitTrack - Upload to GitHub (CodeAlpha_ProjectName)")
    print("=" * 60)
    print()
    
    repo_name = "CodeAlpha_fitnesstracker"
    
    username = input("Enter your GitHub username: ").strip()
    if not username:
        print("Error: Username cannot be empty.")
        return

    custom_name = input(f"Enter repository name (press Enter for default '{repo_name}'): ").strip()
    if custom_name:
        repo_name = custom_name

    print("\nNote: For security, GitHub requires a Personal Access Token (classic with 'repo' scope).")
    print("Generate one at: https://github.com/settings/tokens")
    token = getpass.getpass("Enter your GitHub Personal Access Token: ").strip()
    if not token:
        print("Error: Token cannot be empty.")
        return

    remote_url = f"https://{username}:{token}@github.com/{username}/{repo_name}.git"

    print(f"\nPushing to https://github.com/{username}/{repo_name} ...")
    try:
        porcelain.push('.', remote_url, 'refs/heads/master:refs/heads/main')
        print("\n[SUCCESS] Repository uploaded successfully!")
        print(f"URL: https://github.com/{username}/{repo_name}")
    except Exception as e:
        # If 'master' branch was committed
        try:
            porcelain.push('.', remote_url, 'HEAD:refs/heads/main')
            print("\n[SUCCESS] Repository uploaded successfully!")
            print(f"URL: https://github.com/{username}/{repo_name}")
        except Exception as e2:
            print(f"\n[ERROR] Failed to push: {e2}")
            print("\nPlease make sure:")
            print(f"1. You created the repository '{repo_name}' on https://github.com/new")
            print("2. Your Personal Access Token has 'repo' permission enabled.")

if __name__ == '__main__':
    push_to_github()
