import json, unittest
from unittest.mock import patch
import httpx
from fastapi.testclient import TestClient
from sarvamai import SarvamAI
from backend import main


class AdvisorTests(unittest.TestCase):
    def setUp(self):
        self.sent = []
        self.answer = dict(
            intent="Refund",
            delivery="happy",
            rationale="Positive outcome",
            listen_for="₹१,५००",
        )

        def respond(req):
            self.sent.append(json.loads(req.content))
            return httpx.Response(
                200,
                json=dict(
                    id="test",
                    model="sarvam-105b",
                    created=1,
                    object="chat.completion",
                    choices=[
                        dict(
                            index=0,
                            finish_reason="stop",
                            message=dict(
                                role="assistant", content=json.dumps(self.answer)
                            ),
                        )
                    ],
                ),
            )

        http = httpx.Client(transport=httpx.MockTransport(respond))
        self.addCleanup(http.close)
        stub = SarvamAI(api_subscription_key="dummy", httpx_client=http)
        mock = patch.object(main, "client", return_value=stub)
        mock.start()
        self.addCleanup(mock.stop)
        self.app = TestClient(main.app)

    def plan(self, text):
        return self.app.post("/api/plan", json=dict(text=text, language_code="mr-IN"))

    def test_sdk(self):
        r = self.plan("₹१,५०० जमा झाले.")
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(r.json()["delivery"], "happy")
        self.assertEqual(self.sent[0]["model"], "sarvam-105b")
        self.assertEqual(self.sent[0]["response_format"]["type"], "json_object")

    def test_manual(self):
        self.assertEqual(self.plan("<sad>Unfortunate.").json()["delivery"], "Plain")

    def test_invalid(self):
        self.answer["delivery"] = "<angry>injected"
        self.assertEqual(self.plan("Hello").status_code, 502)
        self.assertEqual(len(self.sent), 1)

    def test_no_words(self):
        self.assertEqual(self.plan("<happy>").status_code, 400)
        self.assertEqual(self.sent, [])

    def test_investigate(self):
        clip = dict(
            audio="private-recording",
            settings=dict(text="₹1,500", language_code="en-IN"),
        )
        with patch.object(main, "clips", {"sample": clip}):
            path = "/api/clips/sample/"
            self.assertEqual(
                self.app.post(path + "investigate", json={}).status_code, 409
            )
            with patch.object(
                main, "transcribe", return_value={"transcript": "₹15,000"}
            ):
                self.assertEqual(
                    self.app.post(path + "review", json={}).status_code, 200
                )
            self.answer = dict(
                assessment="possible_meaning_change",
                hypothesis="Amounts differ",
                listening_check="Which amount?",
                next_experiment="Spell it out.",
            )
            r = self.app.post(path + "investigate", json={})
            self.assertEqual(r.status_code, 200, r.text)
            self.assertNotIn("private-recording", str(self.sent))
            self.assertTrue(
                json.loads(self.sent[0]["messages"][1]["content"])["check_numbers"]
            )
