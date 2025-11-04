// Your web app's Firebase configuration (THIS IS YOUR REAL KEY)
const firebaseConfig = {
  apiKey: "AIzaSyAxOVo0JQ_bdhfR6wY3eyHmE8duCWnlJF0",
  authDomain: "mentor-connect-ebcda.firebaseapp.com",
  projectId: "mentor-connect-ebcda",
  storageBucket: "mentor-connect-ebcda.firebasestorage.app",
  messagingSenderId: "731280817029",
  appId: "1:731280817029:web:c28b8a1c546470ec0fe2ec"
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();


document.addEventListener("DOMContentLoaded", () => {
    
   
    auth.onAuthStateChanged(user => {
        if (user) {
            // User is signed in.
            console.log("User logged in:", user.uid);
            
            
            if (window.location.pathname.endsWith("login.html") || window.location.pathname.endsWith("signup.html")) {
              
                db.collection("users").doc(user.uid).get().then(doc => {
                    if (doc.exists) {
                        const role = doc.data().role;
                        if (role === "mentor") {
                            // If mentor, send to profile page
                            window.location.href = "profile.html";
                        } else {
                            // If mentee, send to dashboard
                            window.location.href = "dashboard.html";
                        }
                    } else {
                        // Failsafe, just send to dashboard
                        window.location.href = "dashboard.html";
                    }
                }).catch(err => {
                    console.error("Error checking user role:", err);
                    window.location.href = "dashboard.html";
                });
            }
        } else {
            // User is signed out.
            console.log("User logged out.");
            
            // If we are on a protected page (dashboard or profile), send to login
            if (window.location.pathname.endsWith("dashboard.html") || window.location.pathname.endsWith("profile.html")) {
                window.location.href = "login.html";
            }
        }
    });

    // --- SIGNUP PAGE LOGIC ---
    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
        signupForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const email = document.getElementById("signup-email").value;
            const password = document.getElementById("signup-password").value;
            const role = document.querySelector('input[name="role"]:checked').value;
            
            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // Signed in 
                    const user = userCredential.user;
                    
                    // Now, create a user document in Firestore
                    return db.collection("users").doc(user.uid).set({
                        email: email,
                        role: role
                    })
                    .then(() => {
                        console.log("User document created!");
                        // Redirect based on role
                        if (role === "mentor") {
                            window.location.href = "profile.html";
                        } else {
                            window.location.href = "dashboard.html";
                        }
                    });
                })
                .catch((error) => {
                    console.error("Signup Error:", error);
                    alert(error.message);
                });
        });
    }

    // --- LOGIN PAGE LOGIC ---
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const email = document.getElementById("login-email").value;
            const password = document.getElementById("login-password").value;
            
            auth.signInWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    
                })
                .catch((error) => {
                    console.error("Login Error:", error);
                    alert(error.message);
                });
        });
    }

    // --- LOGOUT BUTTON LOGIC ---
    const logoutButton = document.getElementById("logout-button");
    if (logoutButton) {
        logoutButton.addEventListener("click", () => {
            auth.signOut().then(() => {
                // Sign-out successful.
            }).catch((error) => {
                console.error("Logout Error:", error);
                alert(error.message);
            });
        });
    }

    // --- PROFILE PAGE LOGIC (UPDATED!) ---
    const profileForm = document.getElementById("profile-form");
    if (profileForm) {
        
        auth.onAuthStateChanged(user => {
            if (user) {
                const docRef = db.collection("users").doc(user.uid);
            
                // Load existing profile data
                docRef.get().then((doc) => {
                    if (doc.exists) {
                        const data = doc.data();
                        if(data.name) document.getElementById("profile-name").value = data.name;
                        
                        // Load new data
                        if(data.qualification) document.getElementById("profile-qualification").value = data.qualification;
                        if(data.experience) document.getElementById("profile-experience").value = data.experience;
                        
                        if(data.expertise) document.getElementById("profile-expertise").value = data.expertise;
                        if(data.calendlyLink) document.getElementById("profile-calendly").value = data.calendlyLink;
                    }
                }).catch(error => console.error("Error loading profile:", error));
                
                // Save profile data on submit
                profileForm.addEventListener("submit", (e) => {
                    e.preventDefault();
                    
                    const name = document.getElementById("profile-name").value;
                    const qualification = document.getElementById("profile-qualification").value; // Get new data
                    const experience = document.getElementById("profile-experience").value; // Get new data
                    const expertise = document.getElementById("profile-expertise").value;
                    const calendlyLink = document.getElementById("profile-calendly").value;
                    
                    docRef.set({
                        name: name,
                        qualification: qualification, // Save new data
                        experience: experience,     // Save new data
                        expertise: expertise,
                        calendlyLink: calendlyLink
                    }, { merge: true }) // 'merge: true' is important!
                    .then(() => {
                        alert("Profile updated successfully!");
                    })
                    .catch((error) => {
                        console.error("Profile Update Error:", error);
                        alert("Error updating profile: " + error.message);
                    });
                });
            }
        });
    }

    // --- DASHBOARD PAGE LOGIC (UPDATED!) ---
    const mentorListContainer = document.getElementById("mentor-list-container");
    if (mentorListContainer) {
        
        let allMentors = []; 
        
        function renderMentors(mentorsToRender) {
            mentorListContainer.innerHTML = ""; 
            
            if (mentorsToRender.length === 0) {
                mentorListContainer.innerHTML = "<p>No mentors found matching your search.</p>";
                return;
            }
            
            mentorsToRender.forEach(mentor => {
                let calendlyLink = mentor.calendlyLink || "#";
                if (calendlyLink !== "#" && !calendlyLink.startsWith("http")) {
                    calendlyLink = "https://" + calendlyLink;
                }

                // Create the HTML for the card, now with the new fields
                const mentorCard = `
                    <div class="mentor-card">
                        <h3>${mentor.name || "Mentor Name"}</h3>
                        
                        <!-- SHOW NEW DATA -->
                        <p><strong>Qualification:</strong> ${mentor.qualification || "Not specified"}</p>
                        <p><strong>Experience:</strong> ${mentor.experience || "N/A"} years</p>
                        
                        <p><strong>Expertise:</strong> ${mentor.expertise || "Not specified"}</p>
                        <a href="${calendlyLink}" target="_blank">Book a Time</a>
                    </div>
                `;
                mentorListContainer.innerHTML += mentorCard;
            });
        }

        // Load all mentors from Firestore
        db.collection("users").where("role", "==", "mentor").get()
            .then((querySnapshot) => {
                allMentors = [];
                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    if (data.name) {
                         allMentors.push(data);
                    }
                });
                renderMentors(allMentors); 
            })
            .catch((error) => {
                console.error("Error getting mentors: ", error);
            });

        // Search Bar Logic
        const searchBar = document.getElementById("search-bar");
        searchBar.addEventListener("keyup", (e) => {
            const searchTerm = e.target.value.toLowerCase();
            
            const filteredMentors = allMentors.filter(mentor => {
                const expertise = (mentor.expertise || "").toLowerCase();
                const name = (mentor.name || "").toLowerCase();
                const qualification = (mentor.qualification || "").toLowerCase(); // Search new field

                return expertise.includes(searchTerm) || name.includes(searchTerm) || qualification.includes(searchTerm);
            });
            
            renderMentors(filteredMentors);
        });
    }

}); // End of DOMContentLoaded