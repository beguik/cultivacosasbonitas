"""Genera las cuatro imágenes estáticas desde un único SVG maestro.
Ejecutar tras editar recursos/amapola-etapas.svg. No se usa en el navegador.
"""
from copy import deepcopy
from pathlib import Path
import xml.etree.ElementTree as ET

RAIZ = Path(__file__).resolve().parent.parent
NAMESPACE = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NAMESPACE)
maestro = ET.parse(RAIZ / 'recursos/amapola-etapas.svg').getroot()
salida = RAIZ / 'recursos/crecimiento'
salida.mkdir(exist_ok=True)
for etapa in range(1, 5):
    dibujo = deepcopy(maestro)
    for grupo in list(dibujo):
        if 'data-etapa' in grupo.attrib:
            if grupo.attrib['data-etapa'] != str(etapa):
                dibujo.remove(grupo)
            else:
                grupo.attrib.pop('display', None)
    dibujo.find(f'{{{NAMESPACE}}}title').text = f'Amapola: etapa {etapa} de 4'
    ET.ElementTree(dibujo).write(salida / f'amapola-{etapa}.svg', encoding='utf-8', xml_declaration=True)
print('Generadas cuatro etapas de amapola con la misma maceta y una flor desde el inicio.')
