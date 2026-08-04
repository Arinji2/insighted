# This is a direct test of the parser service
# Run from backend directory:
# python3 -m testing.test_parser

from services.parser import parse_input_file


def test_csv():
    print("📄 Testing CSV Parser...\n")

    csv_data = """id,text
1,Why is 0/0 not zero?
2,Can I substitute directly?
3,Why can't I divide by zero?
"""

    doubts = parse_input_file("sample.csv", csv_data)

    print(f"✅ Parsed {len(doubts)} doubts\n")

    for doubt in doubts:
        print(f"ID: {doubt.id}")
        print(f"Text: {doubt.text}")
        print("-" * 40)


def test_json():
    print("\n📄 Testing JSON Parser...\n")

    json_data = """
[
    {
        "id": "1",
        "text": "Why is 0/0 not zero?"
    },
    {
        "id": "2",
        "text": "Can I substitute directly?"
    }
]
"""

    doubts = parse_input_file("sample.json", json_data)

    print(f"✅ Parsed {len(doubts)} doubts\n")

    for doubt in doubts:
        print(f"ID: {doubt.id}")
        print(f"Text: {doubt.text}")
        print("-" * 40)


def test_text():
    print("\n📄 Testing TXT Parser...\n")

    text_data = """
Why is 0/0 not zero?
Can I substitute directly?
Why can't I divide by zero?
"""

    doubts = parse_input_file("sample.txt", text_data)

    print(f"✅ Parsed {len(doubts)} doubts\n")

    for doubt in doubts:
        print(f"ID: {doubt.id}")
        print(f"Text: {doubt.text}")
        print("-" * 40)


def main():
    print("🚀 Starting Parser Tests...\n")

    try:
        test_csv()
        test_json()
        test_text()

        print("\n🎉 ALL PARSER TESTS PASSED!")

    except Exception as e:
        print("\n❌ PARSER TEST FAILED!\n")
        print(e)


if __name__ == "__main__":
    main()
