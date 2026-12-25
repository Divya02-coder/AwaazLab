import base64, io, unittest, wave
from unittest.mock import patch
from fastapi.testclient import TestClient
import numpy as np
from backend.main import app
from backend.evaluation.audio_metrics import metrics
from backend.evaluation.accuracy import compare
from backend.evaluation.optimizer import suggestion


def fixture(hz=200):
    stream = io.BytesIO()
    with wave.open(stream, "wb") as f:
        f.setparams((1, 2, 16000, 0, "NONE", "NONE"))
        f.writeframes(
            (15000 * np.sin(2 * np.pi * hz * np.arange(16000) / 16000))
            .astype("<i2")
            .tobytes()
        )
    return base64.b64encode(stream.getvalue()).decode()


class VoiceTests(unittest.TestCase):
    def test_pitch(self):
        self.assertAlmostEqual(metrics(fixture())["pitch_hz"], 200, delta=3)
        self.assertIsNone(metrics(fixture(0))["pitch_hz"])

    def test_entities(self):
        self.assertFalse(compare("₹१,५००", "1500")["check_numbers"])
        self.assertTrue(compare("004821", "4821")["check_numbers"])
        self.assertTrue(compare("₹1,500", "₹15,000")["check_numbers"])

    def test_rewrite(self):
        self.assertIsNone(suggestion("₹1,500.55", "en-IN")[0])
        self.assertIsNone(suggestion("₹1,500", "hi-IN")[0])
        self.assertIn("five hundred", suggestion("₹1,500", "en-IN")[0])
        self.assertEqual(
            suggestion("<happy>Congratulations!", "en-IN")[0], "Congratulations!"
        )

    def test_reference(self):
        web = TestClient(app)
        with patch("backend.main.call", return_value={"transcript": "hello"}) as fn:
            for bad in [fixture(0), "a" * 64]:
                self.assertEqual(
                    web.post(
                        "/api/reference", json=dict(audio=bad, language_code="en-IN")
                    ).status_code,
                    400,
                )
            fn.assert_not_called()
            r = web.post(
                "/api/reference", json=dict(audio=fixture(), language_code="en-IN")
            )
            self.assertEqual(r.json()["transcript"], "hello")
            fn.assert_called_once()
