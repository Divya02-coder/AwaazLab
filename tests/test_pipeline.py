import unittest
from unittest.mock import patch
import httpx
from fastapi.testclient import TestClient
from backend.main import app, SarvamAI, compare


class Tests(unittest.TestCase):
    def setUp(self):
        self.web = TestClient(app)
        self.data = dict(
            text="<happy>Hello Pune!",
            language_code="en-IN",
            speaker="aparna_en_companion",
        )

    def test_validation(self):
        for text, status in [("a" * 501, 422), ("<happy>", 400)]:
            self.assertEqual(
                self.web.post(
                    "/api/clips", json={**self.data, "text": text}
                ).status_code,
                status,
            )

    def test_script(self):
        self.assertEqual(compare("<happy>पुणे! [LAUGH]", "पुणे")["wer"], 0)
        self.assertTrue(compare("Pay 2.50", "Pay 2.05")["check_numbers"])
        self.assertEqual(compare("one two", "one two three")["edits"], [["∅", "three"]])

    def test_sdk(self):
        seen = []

        def mock(req):
            seen.append(req.url.path)
            if req.url.path.endswith("/text-to-speech"):
                self.assertIn(b"bulbul:v4-pro", req.content)
                return httpx.Response(
                    200,
                    json=dict(
                        audios=["Zml4dHVyZQ=="], warnings=["example"], request_id="test"
                    ),
                )
            self.assertIn(b"saaras:v4", req.content)
            return httpx.Response(200, json=dict(transcript="Hello Pune"))

        sdk = SarvamAI(
            api_subscription_key="dummy",
            httpx_client=httpx.Client(transport=httpx.MockTransport(mock)),
        )
        with (
            patch("backend.main.client", return_value=sdk),
            patch("backend.services.tts.wave.open") as wav,
        ):
            wav.return_value.__enter__.return_value.getnframes.return_value = 100
            wav.return_value.__enter__.return_value.getframerate.return_value = 16000
            r = self.web.post("/api/clips", json=self.data)
            self.assertEqual(r.status_code, 200, r.text)
            self.assertEqual(r.json()["warnings"], ["example"])
            r = self.web.post("/api/clips/" + r.json()["id"] + "/review", json={})
            self.assertEqual(r.status_code, 200, r.text)
            self.assertEqual(r.json()["wer"], 0)
            self.assertEqual(len(seen), 2)

    def test_no_retry(self):
        calls = []

        def busy(req):
            calls.append(req)
            return httpx.Response(429, json={})

        sdk = SarvamAI(
            api_subscription_key="dummy",
            httpx_client=httpx.Client(transport=httpx.MockTransport(busy)),
        )
        with patch("backend.main.client", return_value=sdk):
            self.assertIn("429", self.web.post("/api/clips", json=self.data).text)
            self.assertEqual(len(calls), 1)
