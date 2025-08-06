import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import "./CSS/LoginSignup.css";

const LoginSignup = () => {
  const [state, setState] = useState("Login");
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });

  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuth = async (url) => {
    try {
      const response = await fetch(`http://localhost:4000/${url}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("auth-token", data.token);
        window.location.replace("/");
      } else {
        alert(data.errors);
      }
    } catch (err) {
      console.error("Authentication Error:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch("http://localhost:4000/googlelogin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: credentialResponse.credential }), // ✅ send token directly
      });
  
      const data = await res.json();
      console.log("✅ Google Auth Response:", data);
  
      if (data.success) {
        localStorage.setItem("auth-token", data.token);
        window.location.replace("/");
      } else {
        alert("Google Auth Failed");
      }
    } catch (error) {
      console.error("Google Login Failed", error);
      alert("Google Authentication Failed");
    }
  };
  
  
  return (
    <div className="loginsignup">
      <div className="loginsignup-container">
        <h1>{state}</h1>
        <div className="loginsignup-fields">
          {state === "Sign Up" && (
            <input
              type="text"
              placeholder="Your name"
              name="username"
              value={formData.username}
              onChange={changeHandler}
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            name="email"
            value={formData.email}
            onChange={changeHandler}
          />
          <input
            type="password"
            placeholder="Password"
            name="password"
            value={formData.password}
            onChange={changeHandler}
          />
        </div>

        <button onClick={() => handleAuth(state === "Login" ? "login" : "signup")}>
          Continue
        </button>

        <div style={{ marginTop: "20px", textAlign: "center" }}>
          <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => alert("Login Failed")} />
        </div>

        <p className="loginsignup-login">
          {state === "Login" ? (
            <>Create an account? <span onClick={() => setState("Sign Up")}>Click here</span></>
          ) : (
            <>Already have an account? <span onClick={() => setState("Login")}>Login here</span></>
          )}
        </p>

        <div className="loginsignup-agree">
          <input type="checkbox" />
          <p>By continuing, I agree to the terms of use & privacy policy.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;
