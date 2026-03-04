from datetime import datetime
import re
from typing import List, Optional, Tuple
from urllib.parse import urljoin

import httpx
from bs4 import BeautifulSoup, Tag
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SiteNameRequest(BaseModel):
    url: str


class SiteNameResponse(BaseModel):
    site_name: str


class AnnouncementItem(BaseModel):
    title: str
    link: str
    date: str
    content: str


class CrawlResponse(BaseModel):
    announcements: List[AnnouncementItem]


class DeadlineRequest(BaseModel):
    text: str


class DeadlineResponse(BaseModel):
    deadline: Optional[str] = None


DATE_PATTERNS = [
    re.compile(r"(20\d{2})\s*[-./]?\s*(\d{1,2})\s*[-./]?\s*(\d{1,2})"),
    re.compile(r"(20\d{2})(\d{2})(\d{2})"),
]

NOTICE_KEYWORDS = [
    "notice",
    "announcement",
    "board",
    "bbs",
    "\uacf5\uc9c0",
]


def normalize_text(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def parse_candidate_date(text: str) -> Optional[str]:
    if not text:
        return None

    for pattern in DATE_PATTERNS:
        for match in pattern.finditer(text):
            try:
                year, month, day = [int(v) for v in match.groups()]
                dt = datetime(year, month, day)
                return dt.strftime("%Y-%m-%d")
            except ValueError:
                continue
    return None


def is_notice_like(anchor: Tag) -> bool:
    text = normalize_text(anchor.get_text(" ", strip=True)).lower()
    href = (anchor.get("href") or "").lower()
    classes = " ".join(anchor.get("class", []))
    parent_classes = " ".join(anchor.parent.get("class", [])) if anchor.parent else ""
    target = f"{text} {href} {classes} {parent_classes}".lower()
    return any(keyword in target for keyword in NOTICE_KEYWORDS)


def extract_announcements(base_url: str, html: str) -> List[AnnouncementItem]:
    soup = BeautifulSoup(html, "html.parser")
    anchors = soup.select("a[href]")
    items: List[AnnouncementItem] = []
    seen: set[Tuple[str, str]] = set()

    for anchor in anchors:
        title = normalize_text(anchor.get_text(" ", strip=True))
        href = anchor.get("href")
        if not title or not href:
            continue

        if len(title) < 4:
            continue

        if not is_notice_like(anchor):
            continue

        link = urljoin(base_url, href)
        container = anchor.find_parent(["li", "tr", "article", "div"]) or anchor
        content = normalize_text(container.get_text(" ", strip=True))
        date = parse_candidate_date(content) or parse_candidate_date(title) or datetime.now().strftime("%Y-%m-%d")

        key = (title, link)
        if key in seen:
            continue
        seen.add(key)

        items.append(
            AnnouncementItem(
                title=title,
                link=link,
                date=date,
                content=content[:1200],
            )
        )

        if len(items) >= 50:
            break

    return items


@app.post("/api/get-site-name", response_model=SiteNameResponse)
async def get_site_name_endpoint(request: SiteNameRequest):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(request.url, follow_redirects=True, timeout=15.0)
            response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")
        site_name = soup.title.string if soup.title else "Untitled Site"
        return SiteNameResponse(site_name=normalize_text(site_name))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to fetch site name: {exc}") from exc


@app.post("/api/crawl", response_model=CrawlResponse)
async def crawl_url_endpoint(request: SiteNameRequest):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(request.url, follow_redirects=True, timeout=20.0)
            response.raise_for_status()

        announcements = extract_announcements(request.url, response.text)
        return CrawlResponse(announcements=announcements)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to crawl announcements: {exc}") from exc


@app.post("/api/extract-deadline", response_model=DeadlineResponse)
async def extract_deadline_endpoint(request: DeadlineRequest):
    deadline = parse_candidate_date(request.text)
    return DeadlineResponse(deadline=deadline)
