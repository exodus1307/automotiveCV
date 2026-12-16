const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const currentYear = document.querySelector("#current-year");
const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const languageSelect = document.querySelector("#language-select");
const languageStorageKey = "semen-brik-language";
const paletteSelect = document.querySelector("#palette-select");
const defaultPalette = "sky";
const siteHeader = document.querySelector(".site-header");
const currentDateTime = document.querySelector("#current-datetime");

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const blueprintComparisonCanvases = document.querySelectorAll("[data-blueprint-comparison]");

if (blueprintComparisonCanvases.length) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  blueprintComparisonCanvases.forEach((canvas) => {
    const slider = canvas.querySelector(".blueprint-comparison-slider");
    if (!(slider instanceof HTMLInputElement)) {
      return;
    }

    let position = Number(slider.value);
    if (!Number.isFinite(position)) {
      position = 50;
    }
    let direction = 1;
    let lastInteraction = 0;
    let lastFrameTime = 0;
    let animationFrame = 0;
    let isPointerDown = false;

    const setPosition = (nextPosition) => {
      position = Math.min(100, Math.max(0, nextPosition));
      canvas.style.setProperty("--blueprint-position", `${position}%`);
      slider.value = position.toFixed(2);
    };

    const recordInteraction = () => {
      lastInteraction = performance.now() + 5000;
    };

    const handleInput = () => {
      const nextPosition = Number(slider.value);
      if (Number.isFinite(nextPosition)) {
        setPosition(nextPosition);
      }
      recordInteraction();
    };

    const handlePointerDown = () => {
      isPointerDown = true;
      recordInteraction();
    };

    const handlePointerEnd = () => {
      if (!isPointerDown) {
        return;
      }
      isPointerDown = false;
      recordInteraction();
    };

    slider.addEventListener("input", handleInput);
    slider.addEventListener("pointerdown", handlePointerDown);
    slider.addEventListener("keydown", recordInteraction);
    slider.addEventListener("change", recordInteraction);
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
    window.addEventListener("blur", handlePointerEnd);

    setPosition(position);

    const animate = (time) => {
      if (lastFrameTime === 0) {
        lastFrameTime = time;
      }
      const elapsed = Math.min((time - lastFrameTime) / 1000, 0.05);
      lastFrameTime = time;

      if (!isPointerDown && time >= lastInteraction) {
        position += direction * elapsed * 20;
        if (position >= 100) {
          position = 100;
          direction = -1;
        } else if (position <= 0) {
          position = 0;
          direction = 1;
        }
        setPosition(position);
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (!reducedMotion.matches && animationFrame === 0) {
        lastFrameTime = 0;
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const stopAnimation = () => {
      if (animationFrame !== 0) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    };

    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        stopAnimation();
      } else {
        startAnimation();
      }
    });
    startAnimation();
  });
}

const blueprintMarkers = document.querySelectorAll(".blueprint-marker");

if (blueprintMarkers.length) {
  const closeBlueprintMarkers = (except = null) => {
    blueprintMarkers.forEach((marker) => {
      if (marker === except) {
        return;
      }

      marker.classList.remove("is-open");
      marker.setAttribute("aria-expanded", "false");
    });
  };

  blueprintMarkers.forEach((marker) => {
    marker.addEventListener("pointerenter", () => closeBlueprintMarkers(marker));
    marker.addEventListener("focus", () => closeBlueprintMarkers(marker));
    marker.addEventListener("click", () => {
      const shouldOpen = marker.getAttribute("aria-expanded") !== "true";
      closeBlueprintMarkers();
      marker.classList.toggle("is-open", shouldOpen);
      marker.setAttribute("aria-expanded", String(shouldOpen));
    });
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest(".blueprint-marker")) {
      closeBlueprintMarkers();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeBlueprintMarkers();
    }
  });
}

const careerComponentPreviewImages = document.querySelectorAll(
  '.career-component-preview img[src^="assets/crops/"]',
);

if (careerComponentPreviewImages.length) {
  const careerComponentZoomRegion = (sourceImage) => {
    const values = (sourceImage.dataset.zoomRegion || "").split(",").map(Number);
    if (values.length !== 4 || values.some((value) => !Number.isFinite(value))) {
      console.error("Invalid career component zoom region:", sourceImage);
      return null;
    }

    const [x, y, width, height] = values;
    if (x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 1 || y + height > 1) {
      console.error("Career component zoom region is outside the source image:", sourceImage);
      return null;
    }
    return { x, y, width, height };
  };

  const careerComponentThumbnailCrop = (sourceImage, thumbnail, region) => {
    const { naturalWidth, naturalHeight } = sourceImage;
    if (!naturalWidth || !naturalHeight) {
      return;
    }

    const thumbnailWidth = thumbnail.clientWidth;
    const thumbnailHeight = thumbnail.clientHeight;
    const scale = Math.min(
      thumbnailWidth / (naturalWidth * region.width),
      thumbnailHeight / (naturalHeight * region.height),
    );
    const imageWidth = naturalWidth * scale;
    const imageHeight = naturalHeight * scale;
    sourceImage.style.position = "absolute";
    sourceImage.style.width = `${imageWidth}px`;
    sourceImage.style.height = `${imageHeight}px`;
    sourceImage.style.maxWidth = "none";
    sourceImage.style.left = `${(thumbnailWidth - region.width * imageWidth) / 2 - region.x * imageWidth}px`;
    sourceImage.style.top = `${(thumbnailHeight - region.height * imageHeight) / 2 - region.y * imageHeight}px`;
    sourceImage.style.clipPath = `inset(${region.y * 100}% ${(1 - region.x - region.width) * 100}% ${(1 - region.y - region.height) * 100}% ${region.x * 100}%)`;
  };

  const careerComponentZoom = document.createElement("div");
  careerComponentZoom.className = "blueprint-marker-preview career-component-zoom";
  careerComponentZoom.setAttribute("aria-hidden", "true");

  const careerComponentZoomViewport = document.createElement("div");
  careerComponentZoomViewport.className = "career-component-zoom-viewport";
  const careerComponentZoomImage = document.createElement("img");
  careerComponentZoomViewport.appendChild(careerComponentZoomImage);
  careerComponentZoom.appendChild(careerComponentZoomViewport);
  document.body.appendChild(careerComponentZoom);

  const showCareerComponentZoom = (sourceImage, region) => {
    if (!sourceImage.naturalWidth || !sourceImage.naturalHeight) {
      console.error("Career component preview image has not loaded:", sourceImage);
      return;
    }

    careerComponentZoomImage.src = sourceImage.currentSrc || sourceImage.src;
    const anchor = sourceImage.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const margin = Math.min(36, viewportWidth / 2);
    const gap = 8;
    const width = Math.max(1, Math.min(320, window.innerWidth - 72));
    const contentWidth = Math.max(0, width - 8);
    const imageWidth = contentWidth / region.width;
    const imageHeight = imageWidth * sourceImage.naturalHeight / sourceImage.naturalWidth;
    const contentHeight = imageHeight * region.height;
    const height = contentHeight + 8;
    const fitsRight = anchor.right + gap + width <= viewportWidth - margin;
    const fitsLeft = anchor.left - gap - width >= margin;
    let left = fitsRight
      ? anchor.right + gap
      : fitsLeft
        ? anchor.left - width - gap
        : anchor.left + (anchor.width - width) / 2;
    left = Math.max(margin, Math.min(left, viewportWidth - width - margin));
    const top = Math.max(
      margin,
      Math.min(anchor.top + (anchor.height - height) / 2, viewportHeight - height - margin),
    );

    careerComponentZoom.style.left = `${left}px`;
    careerComponentZoom.style.top = `${top}px`;
    careerComponentZoom.style.width = `${width}px`;
    careerComponentZoom.style.height = `${height}px`;
    careerComponentZoomViewport.style.width = `${contentWidth}px`;
    careerComponentZoomViewport.style.height = `${contentHeight}px`;
    careerComponentZoomImage.style.left = `${-region.x * imageWidth}px`;
    careerComponentZoomImage.style.top = `${-region.y * imageHeight}px`;
    careerComponentZoomImage.style.width = `${imageWidth}px`;
    careerComponentZoomImage.style.height = `${imageHeight}px`;
    careerComponentZoom.setAttribute("aria-hidden", "false");
    careerComponentZoom.classList.add("is-visible");
  };
  const hideCareerComponentZoom = (preview = null) => {
    if (preview && preview.matches(":hover, :focus")) {
      return;
    }

    careerComponentZoom.setAttribute("aria-hidden", "true");
    careerComponentZoom.classList.remove("is-visible");
  };

  careerComponentPreviewImages.forEach((sourceImage) => {
    const preview = sourceImage.closest(".career-component-preview");
    const thumbnail = sourceImage.closest(".career-component-thumb");
    const region = careerComponentZoomRegion(sourceImage);
    if (!preview || !thumbnail || !region) {
      return;
    }

    const updateThumbnailCrop = () => careerComponentThumbnailCrop(sourceImage, thumbnail, region);
    sourceImage.addEventListener("load", updateThumbnailCrop, { once: true });
    if (sourceImage.complete && sourceImage.naturalWidth) {
      updateThumbnailCrop();
    }

    preview.tabIndex = 0;
    preview.addEventListener("pointerenter", () => showCareerComponentZoom(sourceImage, region));
    preview.addEventListener("pointerleave", () => hideCareerComponentZoom(preview));
    preview.addEventListener("focus", () => showCareerComponentZoom(sourceImage, region));
    preview.addEventListener("blur", () => hideCareerComponentZoom(preview));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideCareerComponentZoom();
    }
  });
}

function updateCurrentDateTime() {
  if (!currentDateTime) {
    return;
  }

  const now = new Date();
  currentDateTime.dateTime = now.toISOString();
  currentDateTime.textContent = new Intl.DateTimeFormat(document.documentElement.lang || "de", {
    dateStyle: "long",
    timeStyle: "medium",
  }).format(now);
}

if (themeToggle) {
  const initialTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";

  document.documentElement.dataset.theme = initialTheme;
  themeToggle.setAttribute("aria-pressed", String(initialTheme === "dark"));
  if (themeColor) {
    themeColor.setAttribute("content", initialTheme === "dark" ? "#17212b" : "#111a24");
  }

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    themeToggle.setAttribute("aria-pressed", String(nextTheme === "dark"));
    updateThemeToggleLabel();
    if (themeColor) {
      themeColor.setAttribute("content", nextTheme === "dark" ? "#17212b" : "#111a24");
    }
  });
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    updateMenuToggleLabel();
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      updateMenuToggleLabel();
      navigation.classList.remove("is-open");
    }
  });
}

if (navigation && siteHeader) {
  const navigationTargets = Array.from(navigation.querySelectorAll("a[href^='#']"))
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((target) => target.section instanceof HTMLElement);
  const wordmark = siteHeader.querySelector(".wordmark");
  const wordmarkLink = siteHeader.querySelector(".wordmark-name");
  let updateScheduled = false;

  const updateCurrentSection = () => {
    updateScheduled = false;
    const activationLine = window.scrollY + siteHeader.offsetHeight + Math.min(window.innerHeight * 0.3, 260);
    let activeLink = null;

    for (const target of navigationTargets) {
      const sectionTop = target.section.getBoundingClientRect().top + window.scrollY;
      if (sectionTop > activationLine) {
        break;
      }
      activeLink = target.link;
    }

    for (const target of navigationTargets) {
      if (target.link === activeLink) {
        target.link.setAttribute("aria-current", "location");
      } else {
        target.link.removeAttribute("aria-current");
      }
    }

    const isStartActive = activeLink === null;
    wordmark?.classList.toggle("is-current", isStartActive);
    if (wordmarkLink) {
      if (isStartActive) {
        wordmarkLink.setAttribute("aria-current", "location");
      } else {
        wordmarkLink.removeAttribute("aria-current");
      }
    }
  };

  const scheduleCurrentSectionUpdate = () => {
    if (!updateScheduled) {
      updateScheduled = true;
      window.requestAnimationFrame(updateCurrentSection);
    }
  };

  window.addEventListener("scroll", scheduleCurrentSectionUpdate, { passive: true });
  window.addEventListener("resize", scheduleCurrentSectionUpdate);
  window.addEventListener("hashchange", scheduleCurrentSectionUpdate);
  updateCurrentSection();
}

const translations = {
  en: {
    person_name: "Semen Brik",
    degree_title: "M. Eng.",
    page_title: "M. Eng. Semen Brik — Automotive Engineering &amp; Leadership",
    page_description: "M. Eng. Semen Brik — Product Engineering Air Vent team lead and technical project manager with experience in international automotive development, product safety and leadership.",
    og_title: "M. Eng. Semen Brik — Automotive Engineering & Leadership",
    og_description: "Complex vehicle development. Clearly led. Reliably delivered.",
    wordmark_tagline: "AUTOMOTIVE",
    skip_link: "Skip to content",
    aria_logo_home: "M. Eng. Semen Brik — Home",
    aria_primary_navigation: "Primary navigation",
    ui_language: "Choose language",
    ui_palette: "Choose accent color",
    palette_select_prompt: "Choose a color",
    theme_to_dark: "Switch to dark theme",
    theme_to_light: "Switch to light theme",
    theme_toggle_title: "Toggle color theme",
    theme_dark_label: "Dark theme",
    theme_light_label: "Light theme",
    menu_open: "Open navigation",
    menu_close: "Close navigation",
    palette_amber: "Amber",
    palette_cobalt: "Cobalt",
    palette_coral: "Coral",
    palette_crimson: "Crimson",
    palette_cyan: "Cyan",
    palette_emerald: "Emerald",
    palette_forest: "Forest",
    palette_gold: "Gold",
    palette_ice: "Ice blue",
    palette_indigo: "Indigo",
    palette_lime: "Lime",
    palette_magenta: "Magenta",
    palette_mint: "Mint",
    palette_olive: "Olive",
    palette_orchid: "Orchid",
    palette_rose: "Rose",
    palette_sky: "Sky",
    palette_tangerine: "Tangerine",
    palette_teal: "Teal",
    palette_violet: "Violet",
    nav_profile: "Profile",
    nav_expertise: "Expertise",
    nav_projects: "Projects",
    nav_career: "Career",
    nav_testimonials: "Testimonials",
    nav_contact: "Contact",
    hero_title: "Complex development.<br><span>Clearly led.</span>",
    hero_intro: "I bring people, technology and international projects together—from the first concept to a successful start of production.",
    hero_button: "Discuss a project",
    hero_link: "Discover my profile",
    proof_1: "Years in automotive<br>development",
    proof_2: "OEM brands &amp;<br>projects",
    proof_3: "Cross-cultural<br>competencies",
    proof_4: "Team members<br>led",
    proof_5: "Patent application<br>DE102021123956A1",
    profile_label: "01 / PROFILE",
    profile_title: "Understand technology.<br><span>Move teams.</span>",
    profile_lead: "I am <strong>M. Eng. Semen Brik</strong>, a technical project manager and team leader with more than twelve years of experience in international automotive development.",
    profile_text1: "At Tier-1 suppliers and in OEM environments, I manage demanding interior, air vent, cockpit and frontend projects—from acquisition and development to SOP. I combine technical depth in design with clear project leadership, product safety and a focus on what matters.",
    profile_text2: "What sets me apart is my ability to create clarity when many disciplines, suppliers and locations must work together. Complex requirements become robust solutions—and international teams become strong performers.",
    hero_portrait_alt: "Portrait of M. Eng. Semen Brik",
    hero_profile_badge: "PROFILE · AUTOMOTIVE",
    hero_profile_role: "ENGINEERING LEADERSHIP · PRODUCT DEVELOPMENT",
    aria_experience_statistics: "Experience at a glance",
    aria_experience_areas: "Areas of experience",
    profile_tag_acquisition: "Tier-1 &amp; OEM",
    profile_tag_sop: "Acquisition to SOP",
    profile_tag_leadership: "Team leadership",
    profile_tag_international: "International",
    expertise_label: "02 / EXPERTISE",
    expertise_title: "Development with<br><span>foresight.</span>",
    expertise_card_1_title: "Engineering<br>leadership",
    expertise_card_1_text: "Develop teams, manage capacity and make decisions where they move the project forward.",
    expertise_card_1_detail: "TEAM LEADERSHIP · RESOURCE PLANNING · STAKEHOLDER MANAGEMENT",
    expertise_card_2_title: "Product &amp;<br>design engineering",
    expertise_card_2_text: "System understanding and hands-on design experience across air vents, interiors, cockpits and frontend modules.",
    expertise_card_2_detail: "CATIA V5 · SIEMENS NX · GD&T · DMU",
    expertise_card_3_title: "Project delivery<br>&amp; SOP",
    expertise_card_3_text: "From technical acquisition and maturity tracking through validation to a robust start of production.",
    expertise_card_3_detail: "APQP · DVP&R · PPAP · SOP",
    expertise_card_4_title: "Product safety<br>&amp; quality",
    expertise_card_4_text: "Address risks early and safeguard quality throughout the product development process.",
    expertise_card_4_detail: "PSCR · FMEA · 8D · Cp/Cpk",
    expertise_card_5_title: "International<br>collaboration",
    expertise_card_5_text: "Align development teams in Germany, China and India around shared goals.",
    expertise_card_5_detail: "SUPPLIER MANAGEMENT · GLOBAL TEAMS · CUSTOMER INTERFACE",
    expertise_card_6_title: "Business development<br>&amp; customer management",
    expertise_card_6_text: "Turn customer requirements into compelling concepts, robust proposals and successful awards.",
    expertise_card_6_detail: "RFQ · COST ENGINEERING · DESIGN REVIEW",
    blueprint_interior: "Interior",
    blueprint_exterior: "Exterior",
    vehicle_systems_title: "VEHICLE SYSTEM<br>COMPETENCIES",
    vehicle_system_lower_body: "Lower Body Systems",
    vehicle_system_interior: "Interior Systems",
    vehicle_system_greenhouse: "Headliner Module / Greenhouse",
    vehicle_system_emobility: "E-Mobility Systems",
    vehicle_system_thermal: "Thermal Management",
    vehicle_system_integration: "Vehicle Integration",
    vehicle_system_supplier: "Supplier Industrialization",
    vehicle_system_program: "Program Leadership",
    blueprint_kicker: "AI · X-RAY VIEW",
    blueprint_interior_aria: "X-ray view of the vehicle interior",
    blueprint_exterior_aria: "X-ray view of the vehicle exterior structure",
    blueprint_interior_slider_aria: "Slide to compare the interior X-ray and full view",
    blueprint_exterior_slider_aria: "Slide to compare the exterior X-ray and full view",
    component_cockpit: "Cockpit",
    component_headliner_roof: "Headliner / Roof Systems",
    component_apillar_trims: "A-Pillar Trims",
    component_cpillar_trims: "C-Pillar Trims",
    component_cockpit_instrument_panel: "Cockpit / Instrument Panel",
    component_interior_trim_systems: "Interior Trim Systems",
    component_air_vent_systems: "Air Vent Systems",
    component_underbody_panels: "Underbody Panels",
    component_front_end_module: "Front-End Module",
    component_charge_port: "Charge Port",
    component_air_vent: "Air vent",
    component_air_grill_shutter: "Active grille shutter",
    component_thermal_front_end: "Thermal front end",
    component_active_lid: "activeLID",
    component_interior_trim: "Interior trim",
    component_thermal: "Thermal system",
    component_grille: "Radiator grille",
    blueprint_layer_legend: "Experience layers",
    blueprint_layer_code_engineering: "E",
    blueprint_layer_code_middle: "M",
    blueprint_layer_code_series: "L",
    blueprint_layer_engineering: "Engineering",
    blueprint_layer_industrialization: "Manufacturing",
    blueprint_layer_series: "SOP & Launch Support",
    aria_rating_scale: "Rating scale",
    rating_scale_label: "Rating on a five-point scale",
    rating_column_group: "Group",
    rating_column_software: "Software",
    rating_column_rating: "Rating",
    rating_sorted_prefix: "Sorted by",
    rating_sort_ascending: "ascending",
    rating_sort_descending: "descending",
    tool_ratings_label: "SKILLS PROFILE · RATINGS",
    tool_ratings_title: "Software & Tools",
    tool_rating_cad_systems: "CAD & CAx systems",
    tool_rating_web_media: "Web & media",
    tool_rating_office_productivity: "Office & productivity",
    rating_group_cad: "CAD",
    rating_group_gdt: "GD&T",
    rating_group_manufacturing: "Manufacturing",
    rating_group_cae: "CAE",
    rating_group_modelling: "Modelling",
    rating_group_cfd: "CFD",
    rating_group_calculation: "Calculation",
    rating_group_pdm_oem: "PDM & OEM systems",
    rating_group_pdm: "PDM",
    rating_software_databases: "Databases",
    rating_software_cae_meshing: "CAE meshing",
    rating_group_programming: "Programming language",
    rating_group_code_editor: "Code editor",
    rating_group_media: "Media technology",
    rating_group_audio: "Audio technology",
    rating_group_ai: "AI",
    rating_group_project_management: "Project management",
    rating_group_office: "MS Office 365",
    tool_ratings_other: "Other",
    tool_ratings_driving_license: "Driving licence",
    driving_license_class_b: "Class B",
    tool_ratings_interests: "Interests & hobbies",
    tool_hobby_tennis: "Tennis",
    tool_hobby_media_informatics: "Media informatics",
    tool_hobby_music_theory: "Music theory",
    tool_hobby_guitar: "Electric guitar",
    projects_label: "03 / SELECTED EXPERIENCE",
    projects_title: "Projects that leave<br><span>a lasting mark.</span>",
    projects_note: "Project experience for Mercedes-Benz, Audi, Porsche, BMW, Volkswagen, Geely and Lotus, among others.",
    project_index_1: "01 / INTERNATIONAL",
    project_title_1: "Geely / Lotus<br>Air Grill Shutter",
    project_text_1: "International development spanning Germany, China and India, coordinated under tight deadlines and highlighted as a particular achievement in an employment reference.",
    project_geely_lotus_image_alt: "Vehicle front grille with the air shutter highlighted",
    project_tag_china: "CHINA",
    project_tag_india: "INDIA",
    project_tag_coordination: "COORDINATION",
    project_index_2: "02 / BUSINESS DEVELOPMENT",
    project_title_2: "Air Vent<br>production awards",
    project_text_2: "Technical acquisition and sales support for Mercedes-Benz, VW, Audi, Lamborghini and BMW, resulting in five production awards and one pre-development project.",
    project_tag_acquisition: "ACQUISITION",
    project_tag_awards: "5 PRODUCTION AWARDS",
    project_tag_premium: "PREMIUM OEM",
    project_index_3: "03 / E-MOBILITY",
    project_title_3: "Frontend &amp;<br>active kinematics",
    project_text_3: "Pre-development for Mercedes MRA2 / EVA2 and activeLID, including prototypes, assembly planning and patent application <a class='patent-link' href='https://patents.google.com/patent/DE102021123956A1'>DE102021123956A1</a>.",
    project_frontend_image_alt: "Automotive front-end module with grille and louvers",
    project_air_vent_image_alt: "Close-up of an automotive air vent with adjustable louvers",
    project_patent_tag: "Patent application",
    project_tag_mercedes: "MERCEDES",
    project_tag_predevelopment: "PRE-DEVELOPMENT",
    dashboard_label: "KPI DASHBOARD · EDITABLE TEMPLATE",
    dashboard_title: "Project KPIs",
    dashboard_note: "Placeholders for approved project data. Replace the dash values in the data-kpi fields in this file.",
    kpi_duration: "Project duration",
    kpi_budget: "Project budget",
    kpi_team: "Team size",
    kpi_milestones: "Milestone adherence",
    kpi_budget_variance: "Budget variance",
    kpi_quality: "Quality metric",
    kpi_unit_months: "months",
    kpi_unit_currency: "add currency",
    kpi_unit_people: "people / FTE",
    kpi_unit_quality: "PPM / defect rate",
    contact_label: "05 / CONTACT",
    contact_title: "Good projects begin<br>with a <span>conversation.</span>",
    contact_text: "Are you looking for technical leadership, automotive experience or a clear perspective on your next development project? I look forward to connecting.",
    contact_button: "Get in touch",
    contact_location: "74321 Bietigheim-Bissingen, Germany",
    social_linkedin_profile: "Open M. Eng. Semen Brik's LinkedIn profile",
    social_xing_profile: "Open M. Eng. Semen Brik's XING profile",
    social_whatsapp_chat: "Open a WhatsApp chat with M. Eng. Semen Brik",
    testimonials_label: "04 / EMPLOYMENT REFERENCE EXCERPTS",
    testimonials_title: "What collaboration<br><span>looks like in practice.</span>",
    testimonial_1: "Reliable and independent even under pressure: complex tasks are approached systematically and turned into robust solutions.",
    testimonial_2: "Analytical thinking, quick comprehension and a strong sense of responsibility shape the day-to-day work.",
    testimonial_3: "Clear communication and constructive collaboration bring different disciplines together around a common goal.",
    testimonial_4: "International development across Germany, China and India is coordinated clearly and moved forward reliably.",
    career_label: "03 / CAREER",
    career_title: "Experience that<br><span>moves you forward.</span>",
    aria_career_timeline: "Chronological career timeline",
    career_date_current: "SINCE 07/2026",
    career_role_current: "Team Lead, Product Engineering Air Vent",
    career_description_current: "Functional and disciplinary leadership of a five-person team; technical responsibility for Air Vent across series development and acquisition.",
    career_tag_serial_development: "Series development",
    career_tag_team_leadership: "Team leadership",
    career_tag_air_vent_series_development: "Air vent series development",
    career_tag_oem_undisclosed: "OEM not specified",
    career_tag_acquisition: "Acquisition",
    career_tag_technical_acquisition: "Technical acquisition",
    career_tag_development: "Development",
    career_tag_customer_contact: "Customer contact",
    career_tag_team_coordination: "Team coordination",
    career_tag_project_leadership: "Project leadership",
    career_tag_international_work: "International work",
    career_tag_technical_leadership: "Technical leadership",
    career_tag_validation: "Validation",
    career_tag_component_ownership: "Component ownership",
    career_tag_design_engineering: "Design engineering",
    career_tag_series_support: "Series support",
    career_tag_project_management: "Project management",
    career_tag_research: "Research",
    career_role_product_engineer: "Product Engineer, Interior Trim &amp; Air Vent",
    career_description_product_engineer: "Development ownership, customer contact and coordination of internal and external teams, alongside contributions to acquisition and FMEA.",
    career_tag_development_acquisition: "Development &amp; acquisition",
    career_role_project_engineer: "Project Engineer, Cockpit / Frontend Module",
    career_role_project_engineer_map: "Project Engineer, Cockpit / Frontend",
    career_description_project_engineer: "Technical ownership in international pre-series and series development, collaborating with development teams in Germany, China and India.",
    career_role_thermal_project_lead: "Technical Project Lead, Thermal Front End",
    career_description_thermal: "Technical leadership of pre-series and series development for frontend modules, including international project coordination and tolerance management.",
    career_tag_pre_series_development: "Pre-series &amp; series development",
    career_tag_tolerance_management: "Tolerance management",
    career_role_component_engineer: "Development Engineer / Component Owner",
    career_description_component_engineer: "Component ownership for the headliner and pillar package of the E-Class Coupé (C238).",
    career_project_e_class_coupe: "E-Class Coupé (C238)",
    career_project_mercedes_e_class_coupe: "Mercedes-Benz E-Class Coupé (C238)",
    career_company_opmobility: "OPmobility (formerly HBPO) · Sindelfingen",
    career_company_daimler: "Daimler AG (via invenio GmbH) · Sindelfingen",
    career_education_masters: "HTWK Leipzig · Overall grade 1.5",
    career_education_bachelors: "HTWK Leipzig · Overall grade 1.9",
    career_bmw_leipzig_plant: "BMW plant Leipzig",
    career_lightweight_thermoplastic: "Lightweight thermoplastic",
    career_gmt_manufacturing: "GMT manufacturing",
    component_headliner_package: "Headliner package",
    component_pillar_package: "Pillar package",
    career_role_early: "Development, Project Management &amp; Research",
    career_description_early: "Worked on composite structural components and CAD data; research collaboration on human-robot cooperation at the BMW Leipzig plant.",
    component_composite_structures: "Composite structural components",
    component_cad_data: "CAD data",
    career_human_robot_research: "Human-robot research",
    career_human_robot_cooperation: "Human-robot cooperation",
    career_role_masters: "Master of Engineering · Mechanical Engineering",
    career_description_masters: "Focus areas: mechatronics, computer science and freeform surface design using CATIA V5.",
    career_focus_mechatronics: "Mechatronics",
    career_focus_computer_science: "Computer science",
    career_role_bachelors: "Bachelor of Engineering · Mechanical Engineering",
    career_focus_mechanical_engineering: "Mechanical engineering",
    component_interior: "Interior trim",
    component_headliner: "Headliner trim",
    component_pillar: "A-/C-pillar trim",
    component_frontend: "Frontend module",
    component_frontend_module: "Frontend module",
    component_underbody_panels: "Underbody panels",
    component_cad: "CAD",
    career_components: "COMPONENTS",
    career_projects_oems: "PROJECTS / OEMs",
    career_responsibility: "RESPONSIBILITY",
    career_focus: "FOCUS AREAS",
    career_current: "CURRENT",
    career_map_label: "CAREER MAP · PRODUCTS / PROJECTS / OEMs",
    career_map_title: "Components, projects & OEMs at a glance",
    career_map_caption: "Career roles and related components, projects and OEMs",
    career_map_station: "PERIOD / ROLE",
    career_map_components: "COMPONENTS",
    career_map_projects: "PROJECTS",
    career_map_oems: "OEMs",
    footer_back_to_top: "Back to top ↑",
  },
  ru: {
    person_name: "Семён Семёнович Брик",
    degree_title: "Магистр инженерии",
    page_title: "Магистр инженерии Семён Семёнович Брик — Автомобильная инженерия и руководство",
    page_description: "Магистр инженерии Семён Семёнович Брик — руководитель команды Product Engineering Air Vent и технический менеджер проектов с опытом международной автомобильной разработки, безопасности продукции и управления.",
    og_title: "Магистр инженерии Семён Семёнович Брик — автомобильная инженерия и руководство",
    og_description: "Сложная разработка автомобилей. Чёткое руководство. Надёжный результат.",
    wordmark_tagline: "АВТОМОБИЛЬНАЯ ИНЖЕНЕРИЯ",
    skip_link: "Перейти к содержимому",
    aria_logo_home: "Магистр инженерии Семён Семёнович Брик — на главную",
    aria_primary_navigation: "Основная навигация",
    ui_language: "Выбрать язык",
    ui_palette: "Выбрать акцентный цвет",
    palette_select_prompt: "Выбор цвета",
    theme_to_dark: "Включить тёмную тему",
    theme_to_light: "Включить светлую тему",
    theme_toggle_title: "Переключить цветовую тему",
    theme_dark_label: "Тёмная тема",
    theme_light_label: "Светлая тема",
    menu_open: "Открыть навигацию",
    menu_close: "Закрыть навигацию",
    palette_amber: "Янтарный",
    palette_cobalt: "Кобальтовый",
    palette_coral: "Коралловый",
    palette_crimson: "Малиновый",
    palette_cyan: "Голубой",
    palette_emerald: "Изумрудный",
    palette_forest: "Лесной зелёный",
    palette_gold: "Золотой",
    palette_ice: "Ледяной голубой",
    palette_indigo: "Индиго",
    palette_lime: "Лаймовый",
    palette_magenta: "Пурпурный",
    palette_mint: "Мятный",
    palette_olive: "Оливковый",
    palette_orchid: "Орхидея",
    palette_rose: "Розовый",
    palette_sky: "Небесно-голубой",
    palette_tangerine: "Мандариновый",
    palette_teal: "Бирюзовый",
    palette_violet: "Фиолетовый",
    nav_profile: "Профиль",
    nav_expertise: "Компетенции",
    nav_projects: "Проекты",
    nav_career: "Карьера",
    nav_testimonials: "Отзывы",
    nav_contact: "Контакты",
    hero_title: "Сложная разработка.<br><span>Ясное управление.</span>",
    hero_intro: "Я объединяю людей, технологии и международные проекты — от первой концепции до успешного запуска серийного производства.",
    hero_button: "Обсудить проект",
    hero_link: "Обо мне",
    proof_1: "Лет в автомобилестроении",
    proof_2: "Брендов OEM<br>и проектов",
    proof_3: "Межкультурные<br>компетенции",
    proof_4: "Сотрудников<br>в подчинении",
    proof_5: "Патентная заявка<br>DE102021123956A1",
    profile_label: "01 / ПРОФИЛЬ",
    profile_title: "Понимать технику.<br><span>Вести команды.</span>",
    profile_lead: "Я — <strong>Магистр инженерии Семён Семёнович Брик</strong>, технический руководитель проектов и тимлидер с более чем двенадцатилетним опытом в международной автомобильной разработке.",
    profile_text1: "В компаниях-поставщиках уровня Tier 1 и в OEM-среде я руковожу сложными проектами по разработке интерьеров, воздуховодов, кокпитов и передних модулей — от привлечения заказа до серийного производства (SOP). Я сочетаю глубокую инженерную экспертизу с чётким управлением проектами, обеспечением безопасности продукции и фокусом на главном.",
    profile_text2: "Моя сильная сторона — вносить ясность, когда вместе работают специалисты разных направлений, поставщики и площадки. Так сложные требования превращаются в надёжные решения, а международные команды достигают высоких результатов.",
    hero_portrait_alt: "Портрет магистра инженерии Семёна Семёновича Брика",
    hero_profile_badge: "ПРОФИЛЬ · АВТОМОБИЛЬНАЯ ИНЖЕНЕРИЯ",
    hero_profile_role: "ИНЖЕНЕРНОЕ ЛИДЕРСТВО · РАЗРАБОТКА ПРОДУКТА",
    aria_experience_statistics: "Опыт в цифрах",
    aria_experience_areas: "Области опыта",
    profile_tag_acquisition: "Поставщики Tier-1 и OEM",
    profile_tag_sop: "От привлечения заказа до SOP",
    profile_tag_leadership: "Руководство командой",
    profile_tag_international: "Международный опыт",
    expertise_label: "02 / КОМПЕТЕНЦИИ",
    expertise_title: "Разработка с<br><span>перспективой.</span>",
    expertise_card_1_title: "Инженерное<br>лидерство",
    expertise_card_1_text: "Развивать команды, управлять загрузкой и принимать решения, которые продвигают проект.",
    expertise_card_1_detail: "TEAM LEADERSHIP · RESOURCE PLANNING · STAKEHOLDER MANAGEMENT",
    expertise_card_2_title: "Продукт и<br>конструирование",
    expertise_card_2_text: "Системное понимание и практический опыт конструирования Air Vent, интерьеров, кокпитов и передних модулей.",
    expertise_card_2_detail: "CATIA V5 · SIEMENS NX · GD&T · DMU",
    expertise_card_3_title: "Управление проектом<br>и SOP",
    expertise_card_3_text: "От технического привлечения заказа и контроля готовности до валидации и надёжного запуска серии.",
    expertise_card_3_detail: "APQP · DVP&R · PPAP · SOP",
    expertise_card_4_title: "Безопасность<br>и качество продукции",
    expertise_card_4_text: "Заблаговременно выявлять риски и обеспечивать качество на всех этапах разработки продукта.",
    expertise_card_4_detail: "PSCR · FMEA · 8D · Cp/Cpk",
    expertise_card_5_title: "Международное<br>сотрудничество",
    expertise_card_5_text: "Объединять команды разработки в Германии, Китае и Индии вокруг общих целей.",
    expertise_card_5_detail: "SUPPLIER MANAGEMENT · GLOBAL TEAMS · CUSTOMER INTERFACE",
    expertise_card_6_title: "Привлечение заказов<br>и работа с клиентами",
    expertise_card_6_text: "Преобразовывать требования клиентов в убедительные концепции, надёжные предложения и выигранные заказы.",
    expertise_card_6_detail: "RFQ · COST ENGINEERING · DESIGN REVIEW",
    blueprint_interior: "Интерьер",
    blueprint_exterior: "Экстерьер",
    vehicle_systems_title: "СИСТЕМЫ И<br>КОМПЕТЕНЦИИ АВТОМОБИЛЯ",
    vehicle_system_lower_body: "Системы кузова",
    vehicle_system_interior: "Системы интерьера",
    vehicle_system_greenhouse: "Модуль обивки потолка / остекление и крыша",
    vehicle_system_emobility: "Системы электромобильности",
    vehicle_system_thermal: "Термоменеджмент",
    vehicle_system_integration: "Интеграция автомобиля",
    vehicle_system_supplier: "Индустриализация поставщиков",
    vehicle_system_program: "Руководство программами",
    blueprint_kicker: "ИИ · РЕНТГЕНОВСКИЙ ВИД",
    blueprint_interior_aria: "Рентгеновское изображение салона автомобиля",
    blueprint_exterior_aria: "Рентгеновское изображение внешней структуры автомобиля",
    blueprint_interior_slider_aria: "Сравнение рентгеновского и обычного изображения салона",
    blueprint_exterior_slider_aria: "Сравнение рентгеновского и обычного изображения кузова",
    component_cockpit: "Кокпит",
    component_headliner_roof: "Системы потолочной обивки и крыши",
    component_apillar_trims: "Облицовки передних стоек",
    component_cpillar_trims: "Облицовки задних стоек",
    component_cockpit_instrument_panel: "Кокпит / панель приборов",
    component_interior_trim_systems: "Системы отделки интерьера",
    component_air_vent_systems: "Системы вентиляционных дефлекторов",
    component_underbody_panels: "Панели днища",
    component_front_end_module: "Передний модуль",
    component_charge_port: "Зарядный порт",
    component_air_vent: "Дефлектор",
    component_air_grill_shutter: "Активные жалюзи решётки радиатора",
    component_thermal_front_end: "Тепловой передний модуль",
    component_active_lid: "activeLID",
    component_interior_trim: "Облицовка интерьера",
    component_thermal: "Тепловая система",
    component_grille: "Решётка радиатора",
    blueprint_layer_legend: "Области опыта",
    blueprint_layer_code_engineering: "E",
    blueprint_layer_code_middle: "M",
    blueprint_layer_code_series: "L",
    blueprint_layer_engineering: "Инжиниринг",
    blueprint_layer_industrialization: "Производство",
    blueprint_layer_series: "SOP и поддержка запуска",
    aria_rating_scale: "Шкала оценки",
    rating_scale_label: "Оценка по пятибалльной шкале",
    rating_column_group: "Группа",
    rating_column_software: "ПО",
    rating_column_rating: "Оценка",
    rating_sorted_prefix: "Сортировка:",
    rating_sort_ascending: "по возрастанию",
    rating_sort_descending: "по убыванию",
    tool_ratings_label: "ПРОФИЛЬ НАВЫКОВ · ОЦЕНКИ",
    tool_ratings_title: "Программное обеспечение и инструменты",
    tool_rating_cad_systems: "Системы CAD и CAx",
    tool_rating_web_media: "Веб и медиа",
    tool_rating_office_productivity: "Офис и продуктивность",
    rating_group_cad: "CAD",
    rating_group_gdt: "GD&T",
    rating_group_manufacturing: "Производство",
    rating_group_cae: "CAE",
    rating_group_modelling: "Моделирование",
    rating_group_cfd: "CFD",
    rating_group_calculation: "Расчёты",
    rating_group_pdm_oem: "PDM и системы OEM",
    rating_group_pdm: "PDM",
    rating_software_databases: "Базы данных",
    rating_software_cae_meshing: "Построение CAE-сеток",
    rating_group_programming: "Язык программирования",
    rating_group_code_editor: "Редактор кода",
    rating_group_media: "Медиатехника",
    rating_group_audio: "Аудиотехника",
    rating_group_ai: "ИИ",
    rating_group_project_management: "Управление проектами",
    rating_group_office: "MS Office 365",
    tool_ratings_other: "Прочее",
    tool_ratings_driving_license: "Водительское удостоверение",
    driving_license_class_b: "Категория B",
    tool_ratings_interests: "Интересы и увлечения",
    tool_hobby_tennis: "Теннис",
    tool_hobby_media_informatics: "Медиаинформатика",
    tool_hobby_music_theory: "Теория музыки",
    tool_hobby_guitar: "Электрогитара",
    projects_label: "03 / ИЗБРАННЫЙ ОПЫТ",
    projects_title: "Проекты, оставившие<br><span>заметный след.</span>",
    projects_note: "Опыт проектов для Mercedes-Benz, Audi, Porsche, BMW, Volkswagen, Geely и Lotus и других компаний.",
    project_index_1: "01 / МЕЖДУНАРОДНЫЙ ПРОЕКТ",
    project_title_1: "Geely / Lotus<br>Air Grill Shutter",
    project_text_1: "Международная разработка с участием Германии, Китая и Индии, скоординированная в условиях сжатых сроков и отмеченная в характеристике как особое достижение.",
    project_geely_lotus_image_alt: "Передняя часть автомобиля с выделенной воздушной заслонкой",
    project_tag_china: "КИТАЙ",
    project_tag_india: "ИНДИЯ",
    project_tag_coordination: "КООРДИНАЦИЯ",
    project_index_2: "02 / РАЗВИТИЕ БИЗНЕСА",
    project_title_2: "Air Vent<br>серийные заказы",
    project_text_2: "Техническое привлечение заказов и поддержка продаж для Mercedes-Benz, VW, Audi, Lamborghini и BMW: пять серийных заказов и один проект предварительной разработки.",
    project_tag_acquisition: "ПРИВЛЕЧЕНИЕ ЗАКАЗОВ",
    project_tag_awards: "5 СЕРИЙНЫХ ЗАКАЗОВ",
    project_tag_premium: "ПРЕМИАЛЬНЫЕ OEM",
    project_index_3: "03 / ЭЛЕКТРОМОБИЛЬНОСТЬ",
    project_title_3: "Передний модуль и<br>активная кинематика",
    project_text_3: "Предварительная разработка для Mercedes MRA2 / EVA2 и activeLID, включая прототипы, планирование монтажа и патентную заявку <a class='patent-link' href='https://patents.google.com/patent/DE102021123956A1'>DE102021123956A1</a>.",
    project_frontend_image_alt: "Передний модуль автомобиля с решёткой и ламелями",
    project_air_vent_image_alt: "Крупный план автомобильного дефлектора с регулируемыми ламелями",
    project_patent_tag: "Патентная заявка",
    project_tag_mercedes: "MERCEDES",
    project_tag_predevelopment: "ПРЕДВАРИТЕЛЬНАЯ РАЗРАБОТКА",
    dashboard_label: "ПАНЕЛЬ KPI · ШАБЛОН ДЛЯ РЕДАКТИРОВАНИЯ",
    dashboard_title: "Показатели проектов",
    dashboard_note: "Поля для подтверждённых данных проектов. Замените прочерки в элементах data-kpi этого файла.",
    kpi_duration: "Срок проекта",
    kpi_budget: "Бюджет проекта",
    kpi_team: "Размер команды",
    kpi_milestones: "Соблюдение сроков",
    kpi_budget_variance: "Отклонение бюджета",
    kpi_quality: "Показатель качества",
    kpi_unit_months: "месяцев",
    kpi_unit_currency: "указать валюту",
    kpi_unit_people: "человек / FTE",
    kpi_unit_quality: "PPM / доля дефектов",
    contact_label: "05 / КОНТАКТ",
    contact_title: "Хорошие проекты начинаются<br>с <span>разговора.</span>",
    contact_text: "Ищете технического руководителя, специалиста с опытом в автомобильной отрасли или свежий взгляд на следующий проект разработки? Буду рад обсудить сотрудничество.",
    contact_button: "Связаться",
    contact_location: "74321 Битигхайм-Биссинген, Германия",
    social_linkedin_profile: "Открыть профиль магистра инженерии Семёна Семёновича Брика в LinkedIn",
    social_xing_profile: "Открыть профиль магистра инженерии Семёна Семёновича Брика в XING",
    social_whatsapp_chat: "Открыть чат в WhatsApp с магистром инженерии Семёном Семёновичем Брик",
    testimonials_label: "04 / ЦИТАТЫ ИЗ РЕКОМЕНДАТЕЛЬНЫХ ПИСЕМ",
    testimonials_title: "Как выглядит<br><span>эффективное сотрудничество.</span>",
    testimonial_1: "Надёжность и самостоятельность даже при высокой нагрузке: сложные задачи последовательно превращаются в устойчивые решения.",
    testimonial_2: "Аналитическое мышление, способность быстро вникать и высокая ответственность характеризуют повседневную работу.",
    testimonial_3: "Чёткая коммуникация и конструктивное взаимодействие объединяют разные направления ради общей цели.",
    testimonial_4: "Международная разработка в Германии, Китае и Индии координируется чётко и последовательно.",
    career_label: "03 / КАРЬЕРА",
    career_title: "Опыт, который<br><span>двигает вперёд.</span>",
    aria_career_timeline: "Хронология карьеры",
    career_date_current: "С 07/2026",
    career_role_current: "Руководитель команды Product Engineering Air Vent",
    career_description_current: "Функциональное и линейное руководство командой из пяти человек; техническая ответственность за Air Vent в серийной разработке и привлечении заказов.",
    career_tag_serial_development: "Серийная разработка",
    career_tag_team_leadership: "Руководство командой",
    career_tag_air_vent_series_development: "Серийная разработка Air Vent",
    career_tag_oem_undisclosed: "OEM не указан",
    career_tag_acquisition: "Привлечение заказов",
    career_tag_technical_acquisition: "Техническое привлечение заказов",
    career_tag_development: "Разработка",
    career_tag_customer_contact: "Взаимодействие с клиентом",
    career_tag_team_coordination: "Координация команды",
    career_tag_project_leadership: "Руководство проектом",
    career_tag_international_work: "Международная деятельность",
    career_tag_technical_leadership: "Техническое руководство",
    career_tag_validation: "Валидация",
    career_tag_component_ownership: "Ответственность за компонент",
    career_tag_design_engineering: "Конструирование",
    career_tag_series_support: "Сопровождение серийного производства",
    career_tag_project_management: "Управление проектами",
    career_tag_research: "Исследования",
    career_role_product_engineer: "Инженер-конструктор интерьерных деталей и Air Vent",
    career_description_product_engineer: "Ответственность за разработку, взаимодействие с клиентами и координацию внутренних и внешних команд, а также участие в привлечении заказов и FMEA.",
    career_tag_development_acquisition: "Разработка и привлечение заказов",
    career_role_project_engineer: "Инженер проекта: кокпит / передний модуль",
    career_role_project_engineer_map: "Инженер проекта: кокпит / передний модуль",
    career_description_project_engineer: "Техническая ответственность за проекты международной предсерийной и серийной разработки; взаимодействие с командами в Германии, Китае и Индии.",
    career_role_thermal_project_lead: "Технический руководитель проекта Thermal Front End",
    career_description_thermal: "Техническое руководство предварительной и серийной разработкой передних модулей, международная координация проекта и управление допусками.",
    career_tag_pre_series_development: "Предсерийная и серийная разработка",
    career_tag_tolerance_management: "Управление допусками",
    career_role_component_engineer: "Инженер-разработчик / ответственный за компонент",
    career_description_component_engineer: "Ответственность за компоненты потолочной обивки и пакета стоек купе E-класса (C238).",
    career_project_e_class_coupe: "Купе E-класса (C238)",
    career_project_mercedes_e_class_coupe: "Купе Mercedes-Benz E-класса (C238)",
    career_company_opmobility: "OPmobility (ранее HBPO) · Зиндельфинген",
    career_company_daimler: "Daimler AG (через invenio GmbH) · Зиндельфинген",
    career_education_masters: "HTWK Leipzig · Итоговая оценка 1,5",
    career_education_bachelors: "HTWK Leipzig · Итоговая оценка 1,9",
    career_bmw_leipzig_plant: "Завод BMW в Лейпциге",
    career_lightweight_thermoplastic: "Лёгкий термопластик",
    career_gmt_manufacturing: "Производство GMT",
    component_headliner_package: "Пакет потолочной обивки",
    component_pillar_package: "Пакет стоек",
    career_role_early: "Разработка, управление проектами и исследования",
    career_description_early: "Работа с композитными несущими компонентами и CAD-данными; участие в исследовательском проекте по взаимодействию человека и робота на заводе BMW в Лейпциге.",
    component_composite_structures: "Композитные несущие компоненты",
    component_cad_data: "Данные CAD",
    career_human_robot_research: "Исследования взаимодействия человека и робота",
    career_human_robot_cooperation: "Взаимодействие человека и робота",
    career_role_masters: "Магистр инженерии · Машиностроение",
    career_description_masters: "Направления: мехатроника, информатика и конструирование поверхностей свободной формы в CATIA V5.",
    career_focus_mechatronics: "Мехатроника",
    career_focus_computer_science: "Информатика",
    career_role_bachelors: "Бакалавр инженерии · Машиностроение",
    career_focus_mechanical_engineering: "Машиностроение",
    component_interior: "Интерьер",
    component_headliner: "Облицовка потолка салона",
    component_pillar: "Облицовка стоек A/C",
    component_frontend: "Передний модуль",
    component_frontend_module: "Передний модуль",
    component_underbody_panels: "Панели днища",
    component_cad: "CAD",
    career_components: "КОМПОНЕНТЫ",
    career_projects_oems: "ПРОЕКТЫ / OEM",
    career_responsibility: "ОТВЕТСТВЕННОСТЬ",
    career_focus: "ОБЛАСТИ ФОКУСА",
    career_current: "СЕЙЧАС",
    career_map_label: "КАРЬЕРНАЯ СХЕМА · КОМПОНЕНТЫ / ПРОЕКТЫ / OEM",
    career_map_title: "Компоненты, проекты и OEM в обзоре",
    career_map_caption: "Должности и связанные с ними компоненты, проекты и OEM",
    career_map_station: "ПЕРИОД / ДОЛЖНОСТЬ",
    career_map_components: "КОМПОНЕНТЫ",
    career_map_projects: "ПРОЕКТЫ",
    career_map_oems: "OEM",
    footer_back_to_top: "Наверх ↑",
  },
};

function applyLanguage(language) {
  const activeLanguage = Object.prototype.hasOwnProperty.call(translations, language) || language === "de"
    ? language
    : "de";
  document.documentElement.lang = activeLanguage;
  updateCurrentDateTime();
  const dictionary = activeLanguage === "de" ? null : translations[activeLanguage];

  document.querySelectorAll("[data-i18n-degree]").forEach((element) => {
    const key = element.dataset.i18nDegree;
    element.textContent = dictionary && dictionary[key] ? dictionary[key] : "M. Eng.";
  });

  document.querySelectorAll("[data-i18n-name]").forEach((element) => {
    const key = element.dataset.i18nName;
    element.textContent = dictionary && dictionary[key] ? dictionary[key] : "Semen Brik";
  });

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    const germanText = element.dataset.germanText;
    element.innerHTML = dictionary && dictionary[key] ? dictionary[key] : germanText;
  });

  translateAttributes(dictionary);
  updateThemeToggleLabel();
  updateMenuToggleLabel();
  updateToolRatingSortStatuses();

  if (languageSelect) {
    languageSelect.value = activeLanguage;
    const flag = languageSelect.querySelector(".country-flag");
    const code = languageSelect.querySelector(".language-code");
    if (flag) {
      flag.className = `country-flag flag-${activeLanguage === "en" ? "gb" : activeLanguage}`;
    }
    if (code) {
      code.textContent = activeLanguage.toUpperCase();
    }
    languageSelect.closest(".language-switcher")?.querySelectorAll(".language-option").forEach((option) => {
      option.setAttribute("aria-selected", String(option.dataset.language === activeLanguage));
    });
  }

  window.localStorage.setItem(languageStorageKey, activeLanguage);
}

const translatableAttributes = [
  { selector: "[data-i18n-content]", key: "i18nContent", attribute: "content", original: "germanContent" },
  { selector: "[data-i18n-aria-label]", key: "i18nAriaLabel", attribute: "aria-label", original: "germanAriaLabel" },
  { selector: "[data-i18n-title]", key: "i18nTitle", attribute: "title", original: "germanTitle" },
  { selector: "[data-i18n-alt]", key: "i18nAlt", attribute: "alt", original: "germanAlt" },
];

function translateAttributes(dictionary) {
  translatableAttributes.forEach(({ selector, key, attribute, original }) => {
    document.querySelectorAll(selector).forEach((element) => {
      const germanValue = element.dataset[original];
      const translatedValue = dictionary && dictionary[element.dataset[key]];
      element.setAttribute(attribute, translatedValue || germanValue);
    });
  });
}

function getUiTranslation(key, germanText) {
  const language = document.documentElement.lang;
  const dictionary = translations[language];
  return dictionary && dictionary[key] ? dictionary[key] : germanText;
}

function updateToolRatingSortStatus(group) {
  const sortKey = group.dataset.sortKey;
  const direction = group.dataset.sortDirection;
  const status = group.querySelector(".tool-rating-sort-status");
  const button = Array.from(group.querySelectorAll(".tool-rating-sort"))
    .find((candidate) => candidate.dataset.sortKey === sortKey);

  if (!sortKey || !direction || !status || !button) {
    return;
  }

  const label = button.querySelector("[data-i18n]")?.textContent.trim();
  const directionLabel = getUiTranslation(
    direction === "ascending" ? "rating_sort_ascending" : "rating_sort_descending",
    direction === "ascending" ? "aufsteigend" : "absteigend",
  );
  status.textContent = `${getUiTranslation("rating_sorted_prefix", "Sortiert nach")} ${label}, ${directionLabel}`;
}

function updateToolRatingSortStatuses() {
  document.querySelectorAll(".tool-rating-group").forEach(updateToolRatingSortStatus);
}

function sortToolRatingGroup(group, key, direction, originalOrder) {
  const list = group.querySelector(".tool-rating-list");
  const buttons = Array.from(group.querySelectorAll(".tool-rating-sort"));
  if (!list) {
    return;
  }

  const directionFactor = direction === "ascending" ? 1 : -1;
  const collator = new Intl.Collator(document.documentElement.lang || "de", {
    numeric: true,
    sensitivity: "base",
  });
  const rows = Array.from(list.children);

  rows.sort((a, b) => {
    let comparison;
    if (key === "rating") {
      comparison = Number(a.dataset.rating) - Number(b.dataset.rating);
    } else {
      const selector = key === "group" ? ".tool-rating-category" : ".tool-rating-name";
      comparison = collator.compare(
        a.querySelector(selector)?.textContent.trim() || "",
        b.querySelector(selector)?.textContent.trim() || "",
      );
    }
    return comparison === 0
      ? originalOrder.get(a) - originalOrder.get(b)
      : comparison * directionFactor;
  });

  const fragment = document.createDocumentFragment();
  rows.forEach((row) => fragment.append(row));
  list.append(fragment);
  group.dataset.sortKey = key;
  group.dataset.sortDirection = direction;

  buttons.forEach((candidate) => {
    const isActive = candidate.dataset.sortKey === key;
    candidate.setAttribute("aria-pressed", String(isActive));
    const indicator = candidate.querySelector(".tool-rating-sort-indicator");
    if (indicator) {
      indicator.textContent = isActive ? (direction === "ascending" ? "↑" : "↓") : "↕";
    }
  });
  updateToolRatingSortStatus(group);
}

function initializeToolRatingSorting() {
  document.querySelectorAll(".tool-rating-group").forEach((group) => {
    const list = group.querySelector(".tool-rating-list");
    const buttons = Array.from(group.querySelectorAll(".tool-rating-sort"));
    if (!list || buttons.length === 0) {
      return;
    }

    const originalOrder = new Map(Array.from(list.children, (row, index) => [row, index]));
    sortToolRatingGroup(group, "rating", "descending", originalOrder);

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.sortKey;
        if (!key) {
          return;
        }

        const direction = group.dataset.sortKey === key && group.dataset.sortDirection === "ascending"
          ? "descending"
          : "ascending";
        sortToolRatingGroup(group, key, direction, originalOrder);
      });
    });
  });
}

function updateThemeToggleLabel() {
  if (!themeToggle) {
    return;
  }
  const isDark = document.documentElement.dataset.theme === "dark";
  const label = themeToggle.querySelector(".theme-toggle-label");
  themeToggle.setAttribute(
    "aria-label",
    getUiTranslation(
      isDark ? "theme_to_light" : "theme_to_dark",
      isDark ? "Zum hellen Design wechseln" : "Zum dunklen Design wechseln",
    ),
  );
  themeToggle.setAttribute("title", getUiTranslation("theme_toggle_title", "Design umschalten"));
  if (label) {
    label.textContent = getUiTranslation(
      isDark ? "theme_light_label" : "theme_dark_label",
      isDark ? "Helles Design" : "Dunkles Design",
    );
  }
}

function updateMenuToggleLabel() {
  if (!menuToggle) {
    return;
  }
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  const label = menuToggle.querySelector(".sr-only");
  if (label) {
    label.textContent = getUiTranslation(
      isOpen ? "menu_close" : "menu_open",
      isOpen ? "Navigation schließen" : "Navigation öffnen",
    );
  }
}

document.querySelectorAll("[data-i18n]").forEach((element) => {
  element.dataset.germanText = element.innerHTML;
});
translatableAttributes.forEach(({ selector, attribute, original }) => {
  document.querySelectorAll(selector).forEach((element) => {
    element.dataset[original] = element.getAttribute(attribute);
  });
});
document.querySelectorAll("[data-i18n-content]").forEach((element) => {
  element.dataset.germanContent = element.getAttribute("content");
});

const savedLanguage = window.localStorage.getItem(languageStorageKey);
const initialLanguage = ["de", "en", "ru"].includes(savedLanguage) ? savedLanguage : "de";
applyLanguage(initialLanguage);
initializeToolRatingSorting();
window.setInterval(updateCurrentDateTime, 1000);

if (languageSelect) {
  const languageSwitcher = languageSelect.closest(".language-switcher");
  const languageMenu = languageSwitcher?.querySelector(".language-menu");

  languageSelect.addEventListener("click", () => {
    if (!languageMenu) return;
    const isOpen = languageSelect.getAttribute("aria-expanded") === "true";
    languageSelect.setAttribute("aria-expanded", String(!isOpen));
    languageMenu.hidden = isOpen;
  });

  languageSwitcher?.querySelectorAll(".language-option").forEach((option) => {
    option.addEventListener("click", () => {
      applyLanguage(option.dataset.language);
      if (languageMenu) languageMenu.hidden = true;
      languageSelect.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (event) => {
    if (!languageSwitcher?.contains(event.target)) {
      if (languageMenu) languageMenu.hidden = true;
      languageSelect.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && languageMenu) {
      languageMenu.hidden = true;
      languageSelect.setAttribute("aria-expanded", "false");
      languageSelect.focus();
    }
  });
}

document.documentElement.dataset.palette = defaultPalette;
if (paletteSelect) {
  paletteSelect.value = "";
  paletteSelect.addEventListener("change", () => {
    const palette = paletteSelect.value || defaultPalette;
    document.documentElement.dataset.palette = palette;
  });
}

if (siteHeader) {
  const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

const proofBar = document.querySelector(".proof-bar");
const proofCounters = proofBar?.querySelectorAll("[data-counter]");

if (proofBar && proofCounters?.length) {
  proofCounters.forEach((counter) => {
    const value = counter.querySelector(".proof-counter-value");
    if (value) value.textContent = "0";
  });

  const animateProofCounters = () => {
    if (proofBar.dataset.countersStarted === "true") return;
    proofBar.dataset.countersStarted = "true";

    proofCounters.forEach((counter) => {
      const target = Number(counter.dataset.counter);
      const value = counter.querySelector(".proof-counter-value");
      if (!value) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        value.textContent = String(target);
        return;
      }

      const startTime = performance.now();
      const duration = 900;

      const updateCounter = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        value.textContent = String(Math.round(target * easedProgress));
        if (progress < 1) requestAnimationFrame(updateCounter);
      };

      requestAnimationFrame(updateCounter);
    });
  };

  if ("IntersectionObserver" in window) {
    const proofObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        animateProofCounters();
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    proofObserver.observe(proofBar);
  } else {
    animateProofCounters();
  }
}

const revealTargets = document.querySelectorAll(
  ".section-heading, .expertise-card, .tool-rating-group, .tool-additional, " +
  ".timeline-item, .career-map, .testimonial-card, .contact-inner, .component-blueprint, .hero-copy, .hero-visual"
);

if (revealTargets.length) {
  document.documentElement.classList.add("reveal-ready");

  revealTargets.forEach((target) => {
    target.classList.add("js-reveal");

    const siblings = Array.from(target.parentElement?.children || []).filter((element) =>
      element.matches(
        ".section-heading, .expertise-card, .tool-rating-group, .tool-additional, " +
        ".timeline-item, .career-map, .testimonial-card, .component-blueprint"
      )
    );
    const siblingIndex = siblings.indexOf(target);
    if (siblingIndex >= 0) target.style.setProperty("--reveal-index", String(siblingIndex));
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    revealTargets.forEach((target) => revealObserver.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
  }
}
