"""List businesses in a city from OpenStreetMap, with their website and basic info.

Usage:
    python find_businesses.py dentist
    python find_businesses.py dentist --city "Soledad, Colombia"
Needs only the Python standard library.
"""

import argparse
import csv
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

DEFAULT_CITY = "Barranquilla, Colombia"
USER_AGENT = "business-finder-prototype/0.1"
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
# Public Overpass servers, tried in order (the main one is often overloaded)
OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]

# Name typed on the command line -> OpenStreetMap tag
CATEGORIES = {
    "dentist": ("amenity", "dentist"),
    "restaurant": ("amenity", "restaurant"),
    "cafe": ("amenity", "cafe"),
    "bar": ("amenity", "bar"),
    "clinic": ("amenity", "clinic"),
    "vet": ("amenity", "veterinary"),
    "physio": ("healthcare", "physiotherapist"),
    "hairdresser": ("shop", "hairdresser"),
    "beauty": ("shop", "beauty"),
    "mechanic": ("shop", "car_repair"),
    "bakery": ("shop", "bakery"),
    "lawyer": ("office", "lawyer"),
    "hotel": ("tourism", "hotel"),
    "gym": ("leisure", "fitness_centre"),
}

COLUMNS = ["name", "website", "social", "phone", "email", "address", "osm_link"]


def fetch_json(url, data=None):
    request = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=90) as response:
        return json.load(response)


def find_city(city):
    """Return (Overpass area id, full place name) for a city."""
    query = urllib.parse.urlencode({"q": city, "format": "jsonv2", "limit": 10})
    for place in fetch_json(f"{NOMINATIM_URL}?{query}"):
        if place["osm_type"] == "relation":  # only boundaries can be searched inside
            return 3600000000 + int(place["osm_id"]), place["display_name"]
    sys.exit(f'No city boundary found for "{city}". Try "City, Country".')


def find_businesses(area_id, category):
    key, value = CATEGORIES[category]
    query = f'[out:json][timeout:60];nwr["{key}"="{value}"](area:{area_id});out center tags;'
    data = urllib.parse.urlencode({"data": query}).encode()
    for url in OVERPASS_URLS:
        try:
            result = fetch_json(url, data)
        except (OSError, ValueError) as error:
            problem = error
        else:
            # A "remark" means the server gave up partway: the list would be incomplete
            if "remark" not in result:
                return result["elements"]
            problem = result["remark"]
        print(f"{urllib.parse.urlparse(url).netloc} failed: {problem}")
    sys.exit("All Overpass servers failed. Wait a few minutes and retry.")


def first_tag(tags, *keys):
    return next((tags[k] for k in keys if tags.get(k)), "")


def to_row(element):
    tags = element.get("tags", {})
    website = first_tag(tags, "website", "contact:website", "url")
    social = first_tag(tags, "contact:facebook", "contact:instagram", "facebook", "instagram")
    # Some entries put a social page in the website field: that is not a real website
    if re.search(r"(facebook|instagram)\.com", website, re.IGNORECASE):
        social, website = social or website, ""
    street = " ".join(filter(None, [tags.get("addr:street"), tags.get("addr:housenumber")]))
    return {
        "name": tags.get("name", ""),
        "website": website,
        "social": social,
        "phone": first_tag(tags, "phone", "contact:phone", "contact:mobile"),
        "email": first_tag(tags, "email", "contact:email"),
        "address": ", ".join(filter(None, [street, tags.get("addr:postcode")])),
        "osm_link": f"https://www.openstreetmap.org/{element['type']}/{element['id']}",
    }


def main():
    parser = argparse.ArgumentParser(description="List businesses from OpenStreetMap.")
    parser.add_argument("category", choices=sorted(CATEGORIES))
    parser.add_argument("--city", default=DEFAULT_CITY, help="default: %(default)s")
    args = parser.parse_args()

    sys.stdout.reconfigure(errors="replace")  # old consoles can't print every character

    try:
        area_id, place = find_city(args.city)
        print(f"Searching {args.category} in: {place}")
        elements = find_businesses(area_id, args.category)
    except OSError as error:
        sys.exit(f"Request failed ({error}). The free servers may be busy: wait a minute and retry.")

    rows = [to_row(e) for e in elements]
    rows = [r for r in rows if r["name"]]
    # Businesses without a website first: they are the likeliest leads
    rows.sort(key=lambda r: (bool(r["website"]), r["name"].lower()))

    for r in rows:
        print(f"{r['name'][:40]:<40}  {r['website'] or '(no website listed)'}")

    city_slug = re.sub(r"\W+", "-", args.city.lower()).strip("-")
    output = Path(__file__).parent / "results" / f"{args.category}_{city_slug}.csv"
    output.parent.mkdir(exist_ok=True)
    with output.open("w", newline="", encoding="utf-8-sig") as f:  # utf-8-sig so Excel reads accents
        writer = csv.DictWriter(f, fieldnames=COLUMNS)
        writer.writeheader()
        writer.writerows(rows)

    without = sum(not r["website"] for r in rows)
    print(f"\n{len(rows)} businesses, {without} with no website listed. Saved to {output}")


if __name__ == "__main__":
    main()
