# Animațiile lui Paletel

Figurina e în `figurina.py` (scriptul original pentru Blender). `render.py` îi adaugă fața, luminile și brațele, iar `anim.py` obiectele (lupă, scaner, planșetă) și mișcările, câte o funcție `f_<nume>` pentru fiecare.

Din acest folder, cu `bpy` 5.3 și Pillow:

    python anim.py 240 24 ./fr/ cauta,scan      # randează cadrele
    python webp.py                              # le împachetează în public/assets/paletel-*.webp (toate cele 10)

Aplicația alege mișcarea în `gPose()` din `src/vendor/app2.txt`.
