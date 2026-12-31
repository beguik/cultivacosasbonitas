"""Genera las cuatro imágenes de cada planta desde sus SVG maestros.
No se ejecuta en GitHub Pages: las imágenes resultantes ya son estáticas.
"""
from copy import deepcopy
from pathlib import Path
import xml.etree.ElementTree as ET

RAIZ = Path(__file__).resolve().parent.parent
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
NOMBRES = {'olivo':'Olivo','lavanda':'Lavanda','margarita':'Margarita','helecho':'Helecho','romero':'Romero','monstera':'Monstera','amapola':'Amapola','girasol':'Girasol','orquidea':'Orquídea','rosa':'Rosa'}
SALIDA = RAIZ / 'recursos/crecimiento'
SALIDA.mkdir(exist_ok=True)
for especie, nombre in NOMBRES.items():
    maestro = ET.parse(RAIZ / 'recursos' / f'{especie}-etapas.svg').getroot()
    assert len([e for e in maestro if 'data-etapa' in e.attrib]) == 4
    for etapa in range(1, 5):
        dibujo = deepcopy(maestro)
        for grupo in list(dibujo):
            if 'data-etapa' in grupo.attrib:
                if grupo.attrib['data-etapa'] != str(etapa):
                    dibujo.remove(grupo)
                else:
                    grupo.attrib.pop('display', None)
        dibujo.find(f'{{{NS}}}title').text = f'{nombre}: etapa {etapa} de 4'
        ET.ElementTree(dibujo).write(SALIDA / f'{especie}-{etapa}.svg', encoding='utf-8', xml_declaration=True)
print('Generadas 40 imágenes: cuatro etapas para cada una de las diez plantas.')
