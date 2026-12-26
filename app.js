const $ = id => document.getElementById(id);
const input = $("messageInput");
input.addEventListener("input", () => $("charCount").textContent = input.value.length + " characters");
$("sampleBtn").addEventListener("click", () => {
  input.value = "URGENT: Your bank account will be blocked today. Verify your password and OTP immediately at http://secure-login.example.invalid";
  input.dispatchEvent(new Event("input"));
});
const checks = [
  ["Urgency or threat language",/urgent|immediately|within \d+ hours|blocked|suspended|final warning|act now|expires today/i,"Attackers may create pressure so you act without checking."],
  ["Request for sensitive information",/password|otp|one.time password|pin|cvv|bank details|verify your account|login details/i,"Never share passwords, OTPs, PINs or card security codes through a message link."],
  ["Link or web address present",/https?:\/\/|www\./i,"Do not open an unexpected link. Check the domain independently."],
  ["Unexpected reward or prize",/won|winner|prize|claim your reward|free gift|lottery/i,"Unexpected prizes can be used as bait. Verify through an official channel."],
  ["Unusual payment request",/transfer money|payment required|pay now|gift card|upi|send money/i,"Verify payment requests using a known, trusted contact method."],
  ["Attachment or download language",/attachment|download this|open the file|invoice attached|install this/i,"Do not open unexpected attachments or install files from unverified senders."]
];
$("analyzeBtn").addEventListener("click", () => {
  const text = input.value.trim(), panel = $("resultPanel");
  if (!text) { panel.innerHTML = "<h3>Enter message text</h3><p>Paste a sample message to review its wording.</p>"; return; }
  const findings = checks.filter(c => c[1].test(text));
  const level = findings.length >= 3 ? "Several warning signs" : findings.length ? "Some warning signs" : "No obvious pattern found";
  panel.innerHTML = `<p class="eyebrow">LOCAL TEXT REVIEW · ${Math.min(100,findings.length*20)}/100</p><h3>${level}</h3><p class="safe-note">${findings.length ? "Patterns detected in the text:" : "No patterns from this small rule set were detected."}</p>${findings.length ? findings.map(f=>`<div class="finding"><b>⚑ ${f[0]}</b><br>${f[2]}</div>`).join("") : '<div class="finding">No listed warning pattern was found. This does not prove the message is safe.</div>'}<p class="safe-note"><b>Important:</b> This is a basic educational heuristic, not an AI detector or antivirus tool. It does not open links, check sender identity or verify websites.</p>`;
});
const questions = [
 {q:"An unexpected email asks you to verify your password through a link. What should you do?",o:["Click the link quickly","Open the official website independently and check your account","Reply with your password"],a:1,why:"Use a known official website or app. Never provide your password through an unexpected message."},
 {q:"What is phishing?",o:["A fake message or website designed to trick people","A type of computer screen","A safe backup method"],a:0,why:"Phishing uses deceptive messages or websites to steal information or trigger unsafe actions."},
 {q:"What is ransomware?",o:["A password manager","Malware that can encrypt or block access to files","A browser update"],a:1,why:"Ransomware can deny access to data and demand payment."},
 {q:"Which password practice is safest?",o:["Reuse one password everywhere","Use your birthday","Use unique passwords for each account"],a:2,why:"Unique passwords prevent one exposed password from unlocking multiple accounts."},
 {q:"What should you do if you suspect a work account was compromised?",o:["Ignore it","Report it promptly through the official IT/security channel","Post the login details online"],a:1,why:"Prompt reporting helps the responsible team contain the incident and protect accounts."}
];
let qi=0, score=0, answered=false;
function renderQuestion(){
 const q=questions[qi]; answered=false;
 $("quizProgress").textContent=`QUESTION ${qi+1} OF ${questions.length}`;
 $("progressBar").style.width=`${(qi+1)/questions.length*100}%`;
 $("questionText").textContent=q.q;
 $("answerOptions").innerHTML=q.o.map((v,i)=>`<button class="option" data-index="${i}">${String.fromCharCode(65+i)}. ${v}</button>`).join("");
 $("quizFeedback").textContent="Choose the safest response.";
 $("nextQuestion").disabled=true;
 $("nextQuestion").textContent=qi===questions.length-1?"See my result →":"Next question →";
 document.querySelectorAll(".option").forEach(btn=>btn.addEventListener("click",()=>{
   if(answered)return; answered=true; const selected=Number(btn.dataset.index);
   if(selected===q.a){score++;btn.classList.add("correct");$("quizFeedback").textContent="Correct! "+q.why;}
   else{btn.classList.add("wrong");document.querySelectorAll(".option")[q.a].classList.add("correct");$("quizFeedback").textContent="Not quite. "+q.why;}
   $("nextQuestion").disabled=false;
 }));
}
$("nextQuestion").addEventListener("click",()=>{
 if(!answered)return;
 if(qi<questions.length-1){qi++;renderQuestion();}
 else{
  $("quizProgress").textContent="QUIZ COMPLETE";$("questionText").textContent=`You scored ${score} out of ${questions.length}`;
  $("answerOptions").innerHTML=`<p class="safe-note">${score===5?"Excellent work — you recognised all five safe practices.":score>=3?"Good effort. Review the explanations and practise again.":"Keep learning. Review the threat library and try again."}</p>`;
  $("quizFeedback").textContent="This is a practice score from this browser session.";
  $("nextQuestion").textContent="Try again ↻";$("nextQuestion").disabled=false;
  $("nextQuestion").onclick=()=>{qi=0;score=0;$("nextQuestion").onclick=null;renderQuestion();};
 }
});
renderQuestion();