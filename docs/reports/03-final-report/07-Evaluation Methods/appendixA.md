# Appendix A – Construction of the Eindhoven 3D Geospatial Model

This appendix gives the technical details of how the 3D geospatial model used for the computer simulation (Section 7.3) was built in ESC 491. The Three.js view and the Gazebo world use the same model files.

## A.1 Extent of the pilot region and model size

The area of interest (AOI) is defined in the project configuration as 152,761–157,279 m east and 383,434–386,772 m north in the Dutch national grid RD New, approximately 4.5 km × 3.3 km (15.08 km²) around the EHEH runway. Because buildings at the edge of the AOI extend beyond it, the terrain was extended to 152,721–157,591 m east and 383,362–386,892 m north, i.e. 4,870 m × 3,530 m (17.19 km²). The terrain in this window ranges from 14.40 m to 38.20 m NAP (Normaal Amsterdams Peil, the Dutch height datum). Table A.1 gives the size of the model components.

| Component | Vertices | Triangles | Resolution / note |
|---|---|---|---|
| Terrain, V4 (AOI only) | 150,183 | 298,800 | 10 m grid |
| Terrain, V5–V6 (extended window) | 171,911 | 342,144 | 10 m grid |
| Terrain, V7 (extended window) | 294,928 | 588,906 | 1 m cells, maximum vertical error 0.25 m |
| Buildings, V4–V7 (unchanged) | 50,754 | 87,736 | 3,443 LoD1.2-style building prisms |
| Surface layers, V7 | – | – | Four raster layers, 3,896 × 2,824 px at 1.25 m/px |

**Table A.1.** Size of the 3D model components (from the model files and the V7 terrain report).

Table A.1 shows how the terrain developed over the model versions, while the building model was not changed between V4 and V7. The higher triangle count of V7 reflects the finer terrain representation and should not be interpreted as a measured improvement in rendering performance; the surface layers are raster images and therefore have no vertices or triangles. The table documents the scale and level of detail of the model on which the preliminary technical validation of ESC 491 (Section 8) was performed.

## A.2 Coordinate reference system

Raster and building data are delivered in RD New (Amersfoort / RD New, EPSG:28992) [14] with heights in NAP; this was confirmed from the GeoTIFF headers of both DTM files (EPSG:28992, 0.5 m pixels, nodata −9999) and from the 3DBAG file. OpenStreetMap data is delivered in WGS84 (EPSG:4326) and was transformed to RD New with pyproj [15]. All geometry is then shifted to a local metric frame with its origin at the AOI centre (RD 155,020 m, 385,103 m) and heights relative to z₀ = 14.0 m NAP, because absolute RD coordinates lose precision in single-precision graphics arithmetic. For the cursor read-out, the 3D view converts local coordinates back to RD New and to WGS84 with the approximation of Schreutelkamp and Strang van Hees [41].

## A.3 Data processing steps

### Downloading and preparing the datasets

The download scripts query each provider for the AOI and log every request with its result. The AHN DTM and DSM are too large for a single request at 0.5 m, so they were downloaded as 1 km tiles (40 tiles for the AOI) and mosaicked. The AOI DTM has 88.5 % valid pixels; the gaps lie mainly under buildings, as expected for a terrain model. A second DTM was obtained for the extended window; inside the AOI it is identical to the first file. The 3DBAG interface returned 3,472 buildings with their LoD0 footprints and height attributes (ground level, 50th- and 70th-percentile and maximum roof height, roof type).

### Raster and vector processing and coordinate transformations

Raster data (AHN) remain in RD New and are only resampled. 3DBAG footprints are already in RD New and are shifted to the local frame. OpenStreetMap features are transformed from WGS84 to RD New and then rasterised. All outputs use the same origin and z₀, which were fixed in a configuration file when the first models were built and are reused by every later step, so that all layers align.

### Terrain mesh generation

Two methods were used. In V4–V6, the 0.5 m DTM was averaged to 10 m cells, gaps were filled by inverse-distance interpolation [42], and one vertex was placed at each cell; in the extension area, 4.68 % of the cells were interpolated. In V7, the DTM is averaged to 1 m cells using only valid pixels, cells without AHN data are interpolated and recorded in a fill mask, and the grid is triangulated by greedy Delaunay refinement (Delatin) [43], [44] until no cell deviates by more than 0.25 m from the mesh. Flat areas such as the airfield therefore receive large triangles, while ditches and embankments receive small ones. A 0.15 m bound was also tested (990,936 triangles, RMSE 0.047 m) but not adopted, because it nearly doubles the triangle count for a small visual gain.

### Raster, OBJ, GLB and STL conversions

The raster DTM is converted into a triangle mesh. The V4–V6 terrain and the building mesh are stored as Wavefront OBJ; the V7 terrain is stored as binary glTF 2.0 (GLB) [45], which loads faster in a browser than text-based OBJ. Vector surface data are converted into raster PNG textures. No STL conversion is part of the pipeline, because neither the browser model nor the Gazebo world requires STL.

### 3D building models

Each 3DBAG footprint is extruded from its ground height to its 70th-percentile roof height, which corresponds to the flat-roof LoD1.2 representation of 3DBAG [7]. Buildings without height or lower than 2 m are omitted, leaving 3,443 of the 3,472 footprints, which are merged into a single mesh. V7 loads this mesh unchanged and only colours roof and wall faces separately. Real roof shapes are not represented, although 1,706 buildings have the 3DBAG roof type "slanted", because this would require 3DBAG LoD2.2 geometry.

### Merging of geographic layers

All layers share the local frame and are combined in one Three.js scene. The four surface-layer images are composited into one texture and draped on the terrain, and each layer can be shown, hidden or made transparent independently.

### Visualisation of runway, taxiways, aprons, roads, water and land cover

OpenStreetMap features were rasterised at 1.25 m per pixel into four layers (Table A.2). Urban land-use polygons (industrial, residential, military) were not used, because they would cover the whole base, and OpenStreetMap buildings were not used, because 3DBAG provides the building geometry. Areas without mapped land use are shown in a neutral colour labelled "No OSM land use mapped".

| Layer | OSM source | Features | Share of model area | Width rule for line features |
|---|---|---|---|---|
| Land use and vegetation | grass, forest, wood, farmland, meadow, scrub, wetland, sand and similar | 1,000 | 54.62 % | Polygons |
| Water | natural = water | 81 | 1.72 % | Polygons |
| Roads and paths | highway lines (7 proposed roads excluded) | 1,866 | 6.26 % | Width tag (122), lanes × 3.5 m (405), otherwise symbolic class width (1,339) |
| Runway, taxiways, aprons | runway (3), taxiway (113), apron (4) | 120 | 3.43 % | Runway: OSM width tag (45 m); taxiway: symbolic 23 m; apron: polygons |

**Table A.2.** Surface layers derived from OpenStreetMap.

Table A.2 shows that land use and vegetation form by far the largest layer, and how missing width information in OpenStreetMap was handled for line features. These layers make the airfield and its surroundings recognisable in the model, but the symbolic widths are a visual approximation and not measured dimensions.

The symbolic taxiway width of 23 m equals the ICAO Annex 14 taxiway width for code letter E aircraft [46]. It makes the taxiways visible at a realistic scale but is not the measured paved width at EHEH.

## A.4 Comparison of the V6 and V7 models

The development of the 3D environment is summarised in Section 7.3.2. Table A.3 compares V6 with V7, the version whose terrain, building and surface files are also used in the Gazebo world. Views of both versions are shown in Section 8.

| Aspect | V6 | V7 |
|---|---|---|
| Terrain method | AHN DTM averaged to a 10 m grid | AHN DTM, 1 m cells, error-bounded mesh (≤ 0.25 m) |
| Terrain vertices / triangles | 171,911 / 342,144 | 294,928 / 588,906 |
| Buildings | 3,443 LoD1.2-style prisms, one colour | Same geometry, roof and wall colours |
| Surface layers | None | Land use, water, roads, runway, taxiways, aprons |
| Lighting | Fixed lights | Sun position from date and local time, shadow map |
| User interface | Orbit camera, information box | Layer panel, camera presets, north arrow, RD/WGS84 cursor read-out |
| System status display | Static labels | Runtime values, offline test results and live connection shown separately |
| Rendering | Every animation frame | Only after a change; cached shadow map |
| Terrain file format | OBJ | GLB |

**Table A.3.** Comparison of the V6 and V7 3D models.

Table A.3 shows that the transition from V6 to V7 changed the terrain, the surface layers, the lighting, the user interface and the rendering, while the building geometry remained unchanged. The measured effect of the new terrain method on the accuracy against AHN is reported in Section 8.

## A.5 Technical problems and solutions

| Problem | Solution |
|---|---|
| AHN tiles written as an all-zero mosaic because of an implicit nodata value | Explicit nodata value (−9999) |
| Absolute RD coordinates too large for single-precision rendering | Local frame with origin at the AOI centre and z₀ = 14.0 m NAP |
| Buildings at the AOI edge outside the terrain | Extended DTM window and terrain |
| 10 m terrain too coarse (maximum error 7.5 m) and offset by up to about 8 m | Error-bounded V7 mesh with vertices at cell centres |
| DTM gaps under buildings and water | Interpolation with a saved fill mask |
| No taxiway widths in OpenStreetMap | Labelled symbolic width; official BGT data proposed for ESC 492 |
| A missing model file was parsed as an empty model without an error | File availability checked before loading; explicit error message |
| Static status labels looked like live values | Indicators grouped by evidence; nothing shown as connected without a real connection |
| Slow cursor picking on a 676,642-triangle scene | Grid-accelerated picking (25 m cells) |
| Geodata services blocked in the cloud development environment | Data downloaded on a team laptop with reproducible scripts |

**Table A.4.** Technical problems encountered and solutions applied.

Table A.4 is included because several of these solutions directly affect the accuracy and reliability of the model, for example the terrain errors reported in Section 8, and because they explain design decisions in the dashboard and the data pipeline. One issue remains open: the taxiway widths, for which official BGT data is proposed for ESC 492.

## A.6 Functions of the Three.js proof of concept

The Three.js application, served with Vite [47], loads the model files described in Appendix A.3 and provides a layer panel with visibility and opacity control, four camera presets (overview, top, low oblique, face north), a north arrow, a cursor read-out in RD New, WGS84 and model height, and a sun panel. The sun position is computed from the date and local time (Europe/Amsterdam) and drives a directional light with a 4,096 × 4,096 shadow map; sky colour and haze are visual choices, not a physical sky model. To keep the static scene responsive, the view renders only after a change, recomputes the shadow map only when the sun or a layer changes, and uses grid-accelerated cursor picking. Three.js renders geometry and light only; it does not compute flight dynamics, gravity, collisions, sensors or radio propagation.

The System Dashboard of V7 shows runtime values, offline test results and the live connection separately, so that test results are not mistaken for live status; the live connection shows "Not connected" because no WebSocket client has been implemented yet. V9.3 adds a panel for the mock drone and the restricted zones, in which the assumed zones of Table 7.3.4 or the official Dutch drone zones [13] can be shown.
