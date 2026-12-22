---
permalink: /
title: ""
excerpt: ""
author_profile: true
redirect_from: 
  - /about/
  - /about.html
---

{% if site.google_scholar_stats_use_cdn %}
{% assign gsDataBaseUrl = "https://cdn.jsdelivr.net/gh/" | append: site.repository | append: "@" %}
{% else %}
{% assign gsDataBaseUrl = "https://raw.githubusercontent.com/" | append: site.repository | append: "/" %}
{% endif %}
{% assign url = gsDataBaseUrl | append: "google-scholar-stats/gs_data_shieldsio.json" %}

<span class='anchor' id='about-me'></span>

# 😃 About me

I'm an Integrated Ph.D. student at [**Artificial Intelligence & Machine Learning (U-AIM) Lab.**](http://sanctusfactory.com/u-aim/) in KAIST, under the supervision of Prof. Chang D. Yoo. My research centers on **3D vision and 3D reconstruction** — recovering accurate, high-fidelity 3D representations of the world from images. I am broadly interested in **neural rendering, 3D generative modeling, and 3D editing**, bridging classical multi-view geometry with modern deep learning (including Gaussian Splatting and flow/diffusion-based 3D generation) for controllable, high-fidelity 3D content. I also work on **efficient AI**: making large pretrained models run faster and with less memory at inference time, without retraining, such as training-free acceleration of 3D foundation models for long image sequences.

My research interests include:

- 3D Vision & Reconstruction
- Neural Rendering & Gaussian Splatting
- 3D Generation & Editing
- Efficient AI & Inference Acceleration



# 🔥 News

- *2026.12*: 🎉 One paper accepted to **ICLR 2027**
- *2026.09*: 🎉 One paper accepted to **NeurIPS 2026**
- *2026.06*: 🎉 Two papers accepted to **ECCV 2026**
- *2026.05*: 🎉 One paper accepted to **ICML 2026**
<!-- 아래는 자유롭게 더 추가하세요 (옛날 → 최근 순서가 위에서 아래로 보이는 게 일반적입니다) -->
<!-- - *YYYY.MM*: 🎉 ... -->


# 📝 Publications 

## 2027

<div class='paper-box'><div class='paper-box-image'><div><div class="badge">ICLR 2027</div><img src='images/quadvggt_teaser.jpg' alt="QuadVGGT" width="100%"></div></div>
<div class='paper-box-text' markdown="1">

[[C5] QuadVGGT: Quotient Attention for Accelerating Dense-Token Inference in Visual Geometry Grounded Transformers](https://siw00-lim.github.io/QuadVGGT/)

**Siwoo Lim**, Gwanhyeong Koo, Ji Woo Hong, Kyuwon Kim, Chang D. Yoo

<span style="color:#dc2626"><strong>ICLR</strong></span> 2027

[[Project page]](https://siw00-lim.github.io/QuadVGGT/)
</div>
</div>

## 2026

<div class='paper-box'><div class='paper-box-image'><div><div class="badge">NeurIPS 2026</div><img src='images/focusflow_teaser.png' alt="FocusFlow" width="100%"></div></div>
<div class='paper-box-text' markdown="1">

[[C4] Training-Free 3D Editing via Feature-Divergence Localization and Trajectory Correction]()

Tri Ton, **Siwoo Lim**, Joshua Tian Jin Tee, Chang D. Yoo

<span style="color:#dc2626"><strong>NeurIPS</strong></span> 2026
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div><div class="badge">ECCV 2026</div><img src='images/inspace_teaser.jpg' alt="InSpace" width="100%"></div></div>
<div class='paper-box-text' markdown="1">

[[C3] InSpace: Structure-Aware 3D Indoor Scene Generation from a Single 360° Image](https://kookie12.github.io/InSpace-Project-Page)

Gwanhyeong Koo, Hyunsu Kim, Youngji Kim, Taejae Lee, **Siwoo Lim**, Sunjae Yoon, Suyong Yeon, Chang D. Yoo

<span style="color:#dc2626"><strong>ECCV</strong></span> 2026 <span style="color:#dc2626"><strong>(Spotlight)</strong></span>

[[Project page]](https://kookie12.github.io/InSpace-Project-Page)
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div><div class="badge">ECCV 2026</div><img src='images/tango_teaser.jpg' alt="TanGO" width="100%"></div></div>
<div class='paper-box-text' markdown="1">

[[C2] TanGO: Training-Free 3D Editing via Tangent-space Guidance and Optimization](https://siw00-lim.github.io/TanGO-Project-Page/)

**Siwoo Lim**, Sunjae Yoon, Gwanhyeong Koo, Hyeonseo Yun, Chang D. Yoo

<span style="color:#dc2626"><strong>ECCV</strong></span> 2026

[[Project page]](https://siw00-lim.github.io/TanGO-Project-Page/) [[Code]](https://github.com/siw00-lim/TanGO)
</div>
</div>

<div class='paper-box'><div class='paper-box-image'><div><div class="badge">ICML 2026</div><img src='images/overview.jpg' alt="GADA" width="100%"></div></div>
<div class='paper-box-text' markdown="1">

[[C1] GADA: Geometry-Aware Deformable Aggregation for Image-Based Gaussian Splatting]()

**Siwoo Lim**, Sunjae Yoon, Gwanhyeong Koo, Chang D. Yoo

<span style="color:#dc2626"><strong>ICML</strong></span> 2026

[[Project page]](https://siw00-lim.github.io/GADA-Project-Page/) [[Code]](https://github.com/siw00-lim/GADA.git)
</div>
</div>


# 🧑‍🏫 Teaching Assistant

- **[EE331] Introduction to Machine Learning**: 2026 Fall
- **[EE531] Statistical Learning Theory**: 2026 Spring


# 🔍 Reviewer

- **Conference Reviewer**: ECCV 2026, ICLR 2027, CVPR 2027


# 🎖 Honors and Awards
- *2023.03 - 2024.03*, **Leader Scholarship C-1**, College of Software Convergence, Ajou University
- *2022.01 - 2025.01*, **Silla Scholarship**, Silla Culture Scholarship Foundation
<!-- 받으신 상 / 장학금 / 인증서 등을 여기에 더 추가해주세요. -->


# 📖 Educations

- *2025.03 - Present*, **Integrated Ph.D.** in Electrical Engineering. (Korea Advanced Institute of Science and Technology, KAIST)
- *2021.03 - 2025.02*, **B.S.** in Military Digital Convergence. (Ajou University)


# 💻 Internships

- *2023.12 - 2024.02*, [Korea Aerospace Industries (KAI)](https://www.koreaaero.com/), Republic of Korea.
