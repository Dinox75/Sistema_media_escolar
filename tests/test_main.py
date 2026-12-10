import subprocess
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

import main


class GradeTests(unittest.TestCase):
    def test_retries_until_finite_grade_with_decimal_comma(self):
        with patch("builtins.input", side_effect=["", "dez", "-1", "11", "nan", "inf", "7,5"]), patch("builtins.print"):
            self.assertEqual(main.ler_numero("Nota: "), 7.5)

    def test_equal_thresholds_are_rejected(self):
        with patch("builtins.input", side_effect=["7", "7", "7", "5"]), patch("builtins.print"):
            self.assertEqual(main.configurar_medias(), (7, 5))

    def test_cli_reports_recovery_when_average_equals_threshold(self):
        entrypoint = Path(main.__file__)
        result = subprocess.run(
            [sys.executable, str(entrypoint)], input="Python\nSQL\nsair\n7\n5\n4,5\n5,5\n",
            text=True, capture_output=True, timeout=10, check=True,
        )
        self.assertIn("SITUAÇÃO FINAL: RECUPERAÇÃO", result.stdout)
        self.assertIn("Média final: 5.00", result.stdout)
