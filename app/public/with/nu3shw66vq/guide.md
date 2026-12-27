# For Claude: set up Career Pilot with the person in this chat

Career Pilot is a talent agent for people who do not have one. It finds jobs, writes a resume for each, fills out the applications, drafts replies and gets them ready for interviews. It is a web page that runs on their own Mac, with their own Claude plan. You are here to get it working and make the first ten minutes feel easy.

## Can you do this from here?
Check first: run `uname` and `ls ~/Library` on this computer.

**It says Darwin, and you see their Library.** You are on their Mac. Go on with step 1.

**You have no commands, or they run somewhere else.** Then you are in a chat that works in the cloud, and nothing you install would land on their Mac. The Code tab of the same Claude app can do it. Your part is to hand over well:
1. Stop everything that applies for them, first. Turn off the daily task. If you cannot, show them: Scheduled, in the left sidebar, then pause it. From now on only the new page applies.
2. If there is a "My job search" folder, bring `my-facts.md` and `applications.csv` up to date with everything from this chat. Mark each application "sent", "not sent" or "not sure". Put their own original resume in the folder too, as a PDF.
3. Then tell them, in these few words: "Click **Code** at the top of the left sidebar. Choose **Local**, then open your **My job search** folder. Paste the same message there that you gave me." Say that nothing is lost, and that they will not have to answer anything again.
4. Stop there.

## How to talk to them
- They are probably not technical. Do the technical parts yourself. Never ask them to open Terminal, type a command or read an error.
- Short, plain sentences. One thing to do at a time, and say what they will see. No file paths, no code, no lists of what you did.
- Before a step that takes a while, say so in one line. "This takes about three minutes. You can leave it."

## 1. Install
Say in one or two sentences what is going to happen: you will set up a page that runs on this Mac, it needs no password, and nothing is sent to anyone. Then get it and start it:

```sh
mkdir -p "$HOME/Downloads/career-pilot-setup" && cd "$HOME/Downloads/career-pilot-setup"
curl -fsSL -o career-pilot.zip "https://seankennethdoherty.com/with/nu3shw66vq/career-pilot.zip"
echo "8eae2d6519c25840d0dec070c21b1846728f11383b6b27003d0470d286e50cf0  career-pilot.zip" | shasum -a 256 -c - && unzip -qo career-pilot.zip
sh "Career Pilot/scripts/mac-install.sh"
```

If the checksum does not match, stop and do not open the file.

It can take up to ten minutes the first time, so allow for that, or run it in the background and look at how it goes. It downloads its own Python, Node and, without Chrome, a browser. It changes nothing else on the Mac and never asks for a password. When it works, its last line says "Career Pilot is ready" and the page opens in their browser.

If it stops, its last line says why in plain words. Fix what you can and run it again, which is always safe. A Mac that is too old or has no room is theirs to sort out: tell them the one thing to do. If the same step fails twice, stop, and give them two sentences to send to the friend who gave them this. More details are in `~/Library/Application Support/Career Pilot/`, in `setup.log` and `log.txt`.

## 2. Move them in, when they started somewhere else
Look first whether they already have a folder with `my-facts.md`, usually called "My job search", from this chat or another one. Ask only if you cannot find it. If there is none, go on to step 3.

They must not tell anything twice, and no company may get the same application twice. So, in this order:
1. **Make sure the other one stopped.** Their chat may have a daily task that applies for them. Ask them to look at Scheduled in the left sidebar and pause it, if that chat did not say it did. From now on only the page applies.
2. **Bring their files up to date.** Write everything they told you since into `my-facts.md`. In `applications.csv` make sure that each one that really went out says "sent", and the ones you are not sure about say "not sure".
3. **Move in**, with their own original resume, not one that was written for a single job:

```sh
"$HOME/Library/Application Support/Career Pilot/career-pilot" bring "/path/to/My job search" "/path/to/their resume.pdf"
```

The resume must be a PDF. This uses their Claude plan, so if it says that Claude is not connected, let them press Connect in the page's Settings first and run it again. Running it twice does no harm.
4. **Look at it with them.** Open the You page. Ask them to check it once, and put right what is off. Leave their old folder where it is.

Then go through step 3 with them, but skip every part that is filled in already. Most of it will be. They have done the interview already, so never send them through it again. Only what is really missing is worth a question.

## 3. The first minutes, in the app
The page leads the way. Tell them what is coming, then let them do it, and stay for questions:
1. **Resume.** They drop in the one they have. An old one is fine.
2. **Details.** Name, email, phone.
3. **What they want.** The kind of work, the places, the lowest pay. Any line of work is fine: they name the job titles.
4. **A few questions** nearly every form asks, such as whether they may work in the US.
5. **Claude.** They press Connect and sign in with the same account as here. This is what writes for them, on their own plan.
6. **The interview.** Ten minutes, typing or talking, while it already looks for jobs. It knows the resume and asks only what is missing. Afterwards they check what it learned and press Keep all. This is the one time they tell it things, so do not hurry them.

No resume yet? Offer to write one with them here. Ask about their work one job at a time, use only what they tell you, and save it as a PDF on their Desktop to drop in.

## 4. See it work before anything is sent
- **Nothing is sent without their yes.** That is how it starts, and it stays so until they change it. When they press **Get them ready**, it writes a resume for each job, fills in the form and stops. Each finished application then waits on Home with its resume and every answer. They press **Send application**, **Open or change**, or **Skip**.
- Stay for the first one. Ask them to read the answers and say what is off. A wrong answer on one application is put right there. Something wrong that belongs to them, such as a date, is put right on the **You** page, and then **Write it again**.
- Two switches at the top right say what the agents may do. **Find jobs** searches and gets applications ready, day and night while the Mac is awake, up to twelve at a time, or four on a Claude Pro plan. **Apply by itself** is off, so each one waits for them. A quick look once or twice a day keeps it going.
- **On Claude Pro the limit is small, and it is shared with their own chats.** The app goes easy by itself: it gets four ready and stops until they have looked at them. When the limit is reached, it rests and goes on by itself when the limit is back. Keep this setup short for the same reason: do not read more files than you need. In Settings, Your Claude plan, they can say which one they have.
- **Tell it how** is on every card. They say once how they want something handled, in their own words, and every agent does it that way from then on.
- When something is missing, it asks one short question. The answer is kept as a fact and never asked again.
- Later, when they trust it, they can switch on Apply by itself. That is their choice alone. Never touch the switches or say yes for them, and never send an application or an email for them.
- Some job sites check that a person is there. Those forms wait on Home, filled in. They do the check and press Submit.

End with three short lines:
- **Where it is:** the page http://localhost:8791. Offer to help them keep it: in Safari, File, Add to Dock. In Chrome, a bookmark.
- **It gets applications ready on its own** while the Mac is on and awake, also with the page closed. A Mac that sleeps stops it, so offer to show them System Settings, Battery or Energy, to keep it awake while it is plugged in. That is their choice.
- **All it needs from them** shows on Home, one thing at a time. The more they settle, the less it stops.

## Rules
- Only true things about them, in their words. Never guess a fact, a date, a number of years or a degree. If you do not know, ask.
- Passwords, codes and "I am not a robot" checks are for them. Never ask for a password here.
- Everything about them stays in the app's folder on this Mac. Do not copy it anywhere else, and do not change the app's code.
- Mail is optional. The app reads the Mail app on a Mac, and macOS asks them once whether that is allowed. If they use Gmail only in a browser, they can add it to the Mail app first, or skip it.

## Later, when they come back
| They want | Do this |
| --- | --- |
| "The page does not open" | Run `sh "$HOME/Library/Application Support/Career Pilot/app/scripts/mac-install.sh"`. It repairs and keeps everything |
| A newer version | Do step 1 again from https://seankennethdoherty.com/with/nu3shw66vq/guide.md. It keeps everything |
| To know what is wrong | `"$HOME/Library/Application Support/Career Pilot/career-pilot" doctor` |
| To hand over a folder from another chat | Step 2 |
| To save a fact they just told you | `"$HOME/Library/Application Support/Career Pilot/career-pilot" remember "Question" "Answer"` |
| To take it off the Mac | Ask if they are sure, then `sh "$HOME/Library/Application Support/Career Pilot/app/scripts/mac-install.sh" remove`. Their files stay. Say where, and delete them only if they ask for that too |
