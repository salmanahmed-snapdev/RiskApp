import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { isLoggedIn, login } from "../lib/auth";
import { Settings } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";

const LoginPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn()) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const googleResponse = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });

        const idToken = tokenResponse.access_token;

        const apiResponse = await axios.post("http://localhost:8000/api/v1/auth/google", {
          token: idToken,
        });

        login(apiResponse.data.token);
        navigate("/dashboard");
      } catch (error) {
        console.error("Login failed:", error);
        alert("An error occurred during login. Please try again.");
      }
    },
    onError: () => {
      console.error("Login Failed");
      alert("Google login failed. Please try again.");
    },
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-4">
      <div className="mb-8">
        <Settings
          className="w-16 h-16 text-gray-400 animate-spin"
          style={{ animationDuration: "3s" }}
        />
      </div>
      <Card className="w-full max-w-md bg-gray-800 text-white border-gray-700">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Anesthesia Risk Score 2.0</CardTitle>
          <CardDescription className="text-gray-400">Login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button
              onClick={() => googleLogin()}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              Sign in with Google
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;