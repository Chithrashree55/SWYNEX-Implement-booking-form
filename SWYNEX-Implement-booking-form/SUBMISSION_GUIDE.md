# Task 2 — Submission guide

## 1. Local demonstration

Follow README.md. Review the inputs and run the three tests. Demonstrate valid and invalid booking. Open the form with a narrow viewport to check it visually and record your own screenshot/video for the public post. If available, run the optional Playwright suite to generate browser screenshots. You can record the demonstration with Windows Snipping Tool or Game Bar. Do not enter real contact data.

## 2. Create a public GitHub repository

1. Sign in to GitHub and choose New repository.
2. Repository name: **SWYNEX-Implement-booking-form**
3. Set Public. Leave Initialize with README, .gitignore and license unchecked (the project already contains files).
4. Click Create repository. Copy the HTTPS repository URL.

## 3. Upload the project from VS Code

Open the extracted project folder, not its parent. In PowerShell (the VS Code terminal):

```powershell
dir
git init
git add .
git commit -m "Implement validated service booking form"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/SWYNEX-Implement-booking-form.git
git push -u origin main
```

Replace YOUR-USERNAME with your GitHub username (for example, the verified username of your own profile). If Git asks for authentication, use the browser sign-in provided by Git. If origin already exists, check `git remote -v` then use `git remote set-url origin <your-repository-url>` with the actual URL. If Git reports a missing author identity, configure your own Git user name and email using Git's prompted instructions (use GitHub's no-reply email if desired). Run `git status` and verify files on GitHub. Do not upload passwords, private files, browser storage or any confidential resource; verify that the supplied practice resources are allowed to be shared with the reviewer.

Optional live demo: in the GitHub repository go to Settings → Pages → Deploy from a branch → main / root → Save. Once deployed, test the page in incognito. The repository itself is the required project link, not necessarily the live demo.

## 4. LinkedIn explanation (draft)

Customize the draft to accurately reflect what you personally reviewed, implemented, tested and demonstrated. Attach a screenshot or a short screen recording of your actual successful run. Tag the official SWYNEX Technologies page (select it from the @ mention suggestions).

> SWYNEX Web Development Internship — Task 2: Implement Booking Form
>
> I worked on extending the HomeEase simulated service booking website from Task 1. The form uses all 24 supplied synthetic service records and displays service prices, duration, available slots and a live booking summary.
>
> I explored required-field validation, email and date constraints, service-slot validation and local booking confirmation. The project also includes a documented validation matrix and original inputs. AI assistance was used to help implement and test the project; I reviewed the code and demonstrated its operation.
>
> GitHub: [paste actual public repository URL]
>
> #SWYNEX #Internship #WebDevelopment #JavaScript #FrontendDevelopment

Do not claim you personally tested anything you have not run. Alternatively upload your explanation video to a Google Drive folder shared as Anyone with the link — Viewer, if permitted.

## 5. Final submission

Paste the actual public GitHub repository URL in Project link, then paste the actual public LinkedIn post URL (or the shareable Google Drive explanation URL) in Project explanation. Test both links in an incognito window. Submit only after checking the task checklist.

### Checklist status

- [x] Booking form source present.
- [x] All 24 official records and seven original task resources included.
- [x] Actual Node validation tests with expected/observed/evidence and HTTP checks.
- [x] README, original-to-output workflow, assumptions and limitations.
- [ ] Run actual browser manually and attach screenshots/video of your demonstration.
- [ ] Verify public sharing permission for inputs and check GitHub and explanation links in incognito.
- [ ] Submit on internship portal.
