---
title: "Simulation of Nuclear Quantum Effects"
date: 2026-10-16
layout: page
description: "Simulating nuclear quantum effects in water: hydrogen nuclei computed as quantum clouds in a single water molecule, in a proton shared between two molecules, and in a 250-molecule nanodroplet on a supercomputer."
cover: /research/quantum-water/images/labelled-still.webp
---


## What you are looking at

The animation at the top of the [home page](/) is a single water molecule: an oxygen atom and two hydrogen atoms. The nucleus of a hydrogen atom is a proton, and it is so light that it does not behave classically. Quantum chemistry makes it a small fuzzy cloud, showing where the proton is likely to be.

<figure class="paper-figure" style="margin:2.2em auto">
<img src="/research/quantum-water/images/labelled-still.webp" width="1400" height="800" alt="Still frame of the water molecule. Two white glowing proton clouds sit at the tips of a pale translucent electron surface, and a red ball marks the oxygen. Labels name each part.">
</figure>

The motion is a real simulation. We started the protons slightly pulled away from the oxygen, let them go, and computed step by step how the protons and electrons respond. (This is a [real-time NEO](https://doi.org/10.1021/acs.jpclett.0c00701) calculation in our in-house software [ChronusQ](https://github.com/xsligroup/chronusq_public).) We see the protons swing in and out together, showing the symmetric stretch familiar from infrared spectroscopy. One swing takes about nine femtoseconds, nine millionths of a billionth of a second (1 fs = 10<sup>−15</sup> s), so the animation is slowed down enormously.

The quantum nature of the proton is easiest to see when a proton is shared between two molecules. In the small cluster below, a quantum proton sits between two water molecules instead of belonging to either as in a classical description. This can provide an elegant way to depict how [protons travel through water](https://doi.org/10.1038/17579).

<link rel="stylesheet" href="/quantum-water/zundel/zundel.css">
<figure class="paper-figure" style="margin:2.2em auto;max-width:900px">
<div class="qwz"><div class="qwz-poster" role="img" aria-label="Four water molecules drawn as red oxygen spheres inside a pale translucent electron surface, with a glowing proton cloud at every hydrogen position. One cloud sits in the middle, shared between the two central oxygens."></div><canvas class="qwz-canvas"></canvas><button class="qwz-play" type="button" hidden>Play</button></div>
</figure>
<script type="importmap">{ "imports": { "three": "/quantum-water/vendor/three.module.min.js", "three/addons/": "/quantum-water/vendor/addons/" } }</script>
<script type="module" src="/quantum-water/zundel/zundel.js"></script>

## From a single water to a nanodroplet

Liquid water is many molecules bonded to their neighbours. Treating every proton as a quantum cloud, rather than a point, brings the simulation closer to how water really behaves. On the [home page](/), as you scroll, the camera pulls back and the single molecule becomes one of 250 in a small droplet, where nuclear quantum effects can have significant impact.

<figure class="paper-figure" style="margin:2.2em auto;max-width:640px">
<img src="/research/quantum-water/images/cluster-250.webp" width="1350" height="1100" loading="lazy" alt="A roughly spherical droplet of 250 water molecules drawn as red oxygen spheres, with every hydrogen a soft glowing proton cloud, on a dark background, with faint dashed lines between some molecules.">
</figure>

## Making the calculation affordable

A calculation like this grows steeply with size, as every electron and every quantum proton interacts with every other. For the 500-proton droplet, the data describing all those interactions would not fit in any computer's memory. 
Two things together made it possible: **numerical techniques** and **high-performance computing**. Through [Cholesky decomposition](https://doi.org/10.1021/acs.jctc.3c00686), we keep only the key interactions, leaving orders of magnitude less data to store and compute. What remains runs in parallel on 52 nodes of the University of Washington's [Hyak](https://hyak.uw.edu/) cluster, about 10,000 processor cores working on the same droplet and exchanging results over the network ([MPI](https://www.mpi-forum.org/)). Both are built into [ChronusQ](https://github.com/xsligroup/chronusq_public).

<figure class="paper-figure paper-loop-figure" style="margin:2.2em auto;max-width:900px">
<style>.qws-tall.paper-loop{display:none;aspect-ratio:7/12;max-width:400px;margin:0 auto}@media(max-width:720px){.qws-wide.paper-loop{display:none}.qws-tall.paper-loop{display:block}}</style>
<span class="paper-loop qws-wide" data-loop="/portfolio/loops/quantum-water-at-scale"><img class="loop-light" src="/portfolio/loops/quantum-water-at-scale-light.png" alt="All interactions are reduced to the key ones by Cholesky decomposition, spread over 52 compute nodes, and give a droplet of 250 water molecules with 500 quantum protons" width="1300" height="700" loading="lazy"><img class="loop-dark" src="/portfolio/loops/quantum-water-at-scale-dark.png" alt="" width="1300" height="700" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" disablepictureinpicture></video></span>
<span class="paper-loop qws-tall" data-loop="/portfolio/loops/quantum-water-at-scale-tall"><img class="loop-light" src="/portfolio/loops/quantum-water-at-scale-tall-light.png" alt="All interactions are reduced to the key ones by Cholesky decomposition, spread over 52 compute nodes, and give a droplet of 250 water molecules with 500 quantum protons" width="700" height="1200" loading="lazy"><img class="loop-dark" src="/portfolio/loops/quantum-water-at-scale-tall-dark.png" alt="" width="700" height="1200" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" disablepictureinpicture></video></span>
</figure>

## Want the details?

The droplet calculation is described in our paper [*Nuclear–electronic orbital method at scale*](https://doi.org/10.1063/5.0318199) (*APL Computational Physics*, 2026; [summary](/research/neo-at-scale/)), which builds on our [earlier work](https://doi.org/10.1021/acs.jctc.3c00686) (*J. Chem. Theory Comput.*, 2023; [summary](/research/multicomponent-cholesky/)). For the method itself, see the [review by Pavošević, Culpitt and Hammes-Schiffer](https://doi.org/10.1021/acs.chemrev.9b00798) (*Chem. Rev.*, 2020) and the [real-time NEO paper by Zhao et al.](https://doi.org/10.1021/acs.jpclett.0c00701) (*J. Phys. Chem. Lett.*, 2020). The droplet geometry comes from [Reddy et al.](https://doi.org/10.1063/1.5006480) (*J. Chem. Phys.*, 2017).

All of the calculations were run with [ChronusQ](https://github.com/xsligroup/chronusq_public), the open-source program developed in [Xiaosong Li's group](https://uwligroup.org/) ([Williams-Young et al., 2020](https://doi.org/10.1002/wcms.1436)).
