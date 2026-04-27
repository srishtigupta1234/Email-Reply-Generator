import { useState } from "react";
import "./App.css";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Card,
  CardContent,
  Snackbar,
  Alert
} from "@mui/material";
import axios from "axios";

function App() {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("formal");
  const [generatedReply, setGeneratedReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setGeneratedReply("");

    try {
      const response = await axios.post(
        "http://localhost:8080/api/email/generate", // ✅ FIXED ENDPOINT
        {
          emailContent,
          tone
        }
      );

      setGeneratedReply(
        typeof response.data === "string"
          ? response.data
          : JSON.stringify(response.data)
      );
    } catch (err) {
      setError("Failed to generate reply. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedReply);
    setCopied(true);
  };

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      
      {/* HEADER */}
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        AI Email Reply Generator
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Generate professional email replies instantly using AI.
      </Typography>

      {/* INPUT CARD */}
      <Card elevation={3} sx={{ borderRadius: 3 }}>
        <CardContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            
            <TextField
              fullWidth
              multiline
              rows={10}
              label="Email Content"
              placeholder="Paste the email you received..."
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
            />

            <FormControl fullWidth>
              <InputLabel>Tone</InputLabel>
              <Select
                value={tone}
                label="Tone"
                onChange={(e) => setTone(e.target.value)}
              >
                <MenuItem value="formal">Formal</MenuItem>
                <MenuItem value="friendly">Friendly</MenuItem>
                <MenuItem value="informal">Informal</MenuItem>
                <MenuItem value="professional">Professional</MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={!emailContent || loading}
              sx={{ height: 50, borderRadius: 2 }}
            >
              {loading ? <CircularProgress size={24} /> : "Generate Reply"}
            </Button>

          </Box>
        </CardContent>
      </Card>

      {/* ERROR */}
      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      {/* OUTPUT */}
      {generatedReply && (
        <Card elevation={3} sx={{ mt: 4, borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Generated Reply
            </Typography>

            <TextField
              fullWidth
              multiline
              rows={10}
              value={generatedReply}
              InputProps={{ readOnly: true }}
            />

            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={handleCopy}
            >
              Copy to Clipboard
            </Button>
          </CardContent>
        </Card>
      )}

      {/* COPY SUCCESS */}
      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
      >
        <Alert severity="success">Copied to clipboard!</Alert>
      </Snackbar>
    </Container>
  );
}

export default App;