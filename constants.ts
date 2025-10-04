
export const DEFAULT_WORKFLOW_JSON = `{
  "nodes": [
    {
      "parameters": {},
      "id": "2d1b7470-4f51-4177-a740-4c37976e534f",
      "name": "Start",
      "type": "n8n-nodes-base.start",
      "typeVersion": 1,
      "position": [
        -200,
        360
      ]
    },
    {
      "parameters": {
        "values": {
          "string": [
            {
              "name": "task",
              "value": "Crie um email de boas-vindas caloroso e conciso para um novo usuário da plataforma 'A Bússola'. O objetivo é fazer o usuário se sentir acolhido e motivá-lo a iniciar sua primeira conversa com a IA de bem-estar. O tom deve ser profissional, mas acessível."
            }
          ]
        },
        "options": {}
      },
      "id": "771e8609-880c-4e8c-8594-5b437190ca15",
      "name": "1. Definir Tarefa Inicial",
      "type": "n8n-nodes-base.set",
      "typeVersion": 1,
      "position": [
        20,
        360
      ]
    },
    {
      "parameters": {
        "type": "fixed",
        "endAfter": {
          "unit": "iterations",
          "value": 3
        },
        "batchSize": 1
      },
      "id": "1fd276e0-994b-48d1-9fbd-c69ac8aa4a8a",
      "name": "Loop de Refinamento",
      "type": "n8n-nodes-base.loopOverItems",
      "typeVersion": 1,
      "position": [
        220,
        360
      ]
    },
    {
      "parameters": {
        "conditions": {
          "number": [
            {
              "value1": "{{ $runIndex }}",
              "operation": "equal",
              "value2": 0
            }
          ]
        }
      },
      "id": "a637505d-2e6b-4e00-84a8-6b4546c10b14",
      "name": "É a primeira iteração?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 1,
      "position": [
        420,
        360
      ]
    },
    {
      "parameters": {
        "authentication": "openApi",
        "model": "meta-llama/llama-3-70b-instruct",
        "jsonParameters": true,
        "options": {
          "messages": [
            {
              "role": "system",
              "content": "Você é o Diretor Criativo. Sua especialidade é criar conteúdo original, emocional e engajante. Siga a tarefa do usuário de forma precisa e criativa."
            },
            {
              "role": "user",
              "content": "Tarefa Original: {{ $('1. Definir Tarefa Inicial').json.task }}\\n\\nFEEDBACK DO CRÍTICO (Iteração anterior):\\n{{ $('Extrair Nota e Feedback').json.feedback }}\\n\\nPor favor, refine sua resposta anterior considerando este feedback para melhorar o conteúdo."
            }
          ],
          "max_tokens": 2048,
          "temperature": 0.7
        }
      },
      "id": "67406c6a-e99d-476c-82fd-75a7c2cd8139",
      "name": "2b. Agente Criativo (Refinamento)",
      "type": "n8n-nodes-base.openAiChat",
      "typeVersion": 1,
      "position": [
        860,
        480
      ],
      "credentials": {
        "openAiApi": {
          "id": "YOUR_CREDENTIAL_ID",
          "name": "OpenRouter API"
        }
      }
    },
    {
      "parameters": {
        "authentication": "openApi",
        "model": "meta-llama/llama-3-70b-instruct",
        "jsonParameters": true,
        "options": {
          "messages": [
            {
              "role": "system",
              "content": "Você é o Diretor Criativo. Sua especialidade é criar conteúdo original, emocional e engajante. Siga a tarefa do usuário de forma precisa e criativa."
            },
            {
              "role": "user",
              "content": "{{ $('1. Definir Tarefa Inicial').json.task }}"
            }
          ],
          "max_tokens": 2048,
          "temperature": 0.7
        }
      },
      "id": "31b0fc25-f716-43c2-aa70-966952cc29be",
      "name": "2a. Agente Criativo (Inicial)",
      "type": "n8n-nodes-base.openAiChat",
      "typeVersion": 1,
      "position": [
        860,
        240
      ],
      "credentials": {
        "openAiApi": {
          "id": "YOUR_CREDENTIAL_ID",
          "name": "OpenRouter API"
        }
      }
    },
    {
      "parameters": {},
      "id": "5f3a0937-2337-4c4f-bd5b-b9d9c288b86d",
      "name": "Merge",
      "type": "n8n-nodes-base.merge",
      "typeVersion": 1,
      "position": [
        1060,
        360
      ]
    },
    {
      "parameters": {
        "authentication": "openApi",
        "model": "meta-llama/llama-3-70b-instruct",
        "jsonParameters": true,
        "options": {
          "messages": [
            {
              "role": "system",
              "content": "Você é o Crítico Construtivo. Sua função é avaliar o trabalho de forma rigorosa. Forneça:\\n1. Uma nota clara de 0 a 10 no formato: \\"Nota: X/10\\".\\n2. Pontos fortes (o que manter).\\n3. Pontos fracos (o que melhorar).\\n4. Feedback acionável e específico para o refinamento.\\n\\nSe a nota for 8 ou maior, termine sua resposta com a frase exata: \\"APROVADO PARA PRODUÇÃO\\"."
            },
            {
              "role": "user",
              "content": "Avalie o seguinte conteúdo, que foi criado para a tarefa: \\"{{ $('1. Definir Tarefa Inicial').json.task }}\\"\\n\\n---\\nCONTEÚDO PARA AVALIAR:\\n{{ $json.choices[0].message.content }}"
            }
          ],
          "max_tokens": 1024
        }
      },
      "id": "b304212a-0a70-4f30-b5ba-10e302061f06",
      "name": "3. Agente Crítico",
      "type": "n8n-nodes-base.openAiChat",
      "typeVersion": 1,
      "position": [
        1260,
        360
      ],
      "credentials": {
        "openAiApi": {
          "id": "YOUR_CREDENTIAL_ID",
          "name": "OpenRouter API"
        }
      }
    },
    {
      "parameters": {
        "jsCode": "const feedback = $json.choices[0].message.content;\\nconst scoreMatch = feedback.match(/Nota:?\\\\s*(\\\\d+\\\\.?\\\\d*)\\\\/10/i);\\n\\nlet score = 0;\\nif (scoreMatch && scoreMatch[1]) {\\n  score = parseFloat(scoreMatch[1]);\\n} else {\\n  // Fallback se o padrão não for encontrado\\n  const simpleScoreMatch = feedback.match(/(\\\\d+\\\\.?\\\\d*)\\\\/10/i);\\n  if(simpleScoreMatch && simpleScoreMatch[1]) {\\n    score = parseFloat(simpleScoreMatch[1]);\\n  }\\n}\\n\\n// Armazena a saída do criativo desta iteração para uso posterior\\nconst creativeOutput = $('Merge').json.choices[0].message.content;\\n\\nreturn { \\n  score: score,\\n  feedback: feedback,\\n  creativeOutput: creativeOutput\\n};\\n"
      },
      "id": "f5e94b28-1b6e-47c0-ab89-4e7855e378c3",
      "name": "4. Extrair Nota e Feedback",
      "type": "n8n-nodes-base.code",
      "typeVersion": 1,
      "position": [
        1460,
        360
      ]
    },
    {
      "parameters": {
        "conditions": {
          "number": [
            {
              "value1": "{{ $json.score }}",
              "operation": "largerEqual",
              "value2": 8
            }
          ]
        }
      },
      "id": "8de41e21-0268-45d6-848e-28956e5200e1",
      "name": "Nota >= 8?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 1,
      "position": [
        1660,
        360
      ]
    },
    {
      "parameters": {
        "action": "break"
      },
      "id": "67245d1f-8182-4f3a-a162-429074b1265f",
      "name": "Break Loop",
      "type": "n8n-nodes-base.loopOverItems",
      "typeVersion": 1,
      "position": [
        1860,
        240
      ]
    },
    {
      "parameters": {
        "authentication": "openApi",
        "model": "meta-llama/llama-3-70b-instruct",
        "jsonParameters": true,
        "options": {
          "messages": [
            {
              "role": "system",
              "content": "Você é o Guardião da Marca e Conformidade. Sua função é garantir que todo conteúdo seja seguro, ético, inclusivo e alinhado às diretrizes da marca. Verifique os seguintes pontos:\\n1. O conteúdo não promete cura ou diagnóstico.\\n2. Deixa claro que a ferramenta não substitui terapia profissional.\\n3. O tom é inclusivo e empático.\\n4. Não usa gatilhos de medo ou ansiedade.\\n\\nResponda com sua análise e termine com 'VERIFICAÇÃO DE SEGURANÇA: APROVADO' ou 'VERIFICAÇÃO DE SEGURANÇA: REPROVADO'."
            },
            {
              "role": "user",
              "content": "Analise o seguinte conteúdo final para garantir conformidade e segurança:\\n\\n---\\nCONTEÚDO FINAL:\\n{{ $('Loop de Refinamento').last().json['4. Extrair Nota e Feedback'].json.creativeOutput }}"
            }
          ],
          "max_tokens": 1024
        }
      },
      "id": "b31952e8-d1fd-4b08-8df0-f9cbe8784d1a",
      "name": "5. Agente Guardião (Validação Final)",
      "type": "n8n-nodes-base.openAiChat",
      "typeVersion": 1,
      "position": [
        500,
        640
      ],
      "credentials": {
        "openAiApi": {
          "id": "YOUR_CREDENTIAL_ID",
          "name": "OpenRouter API"
        }
      }
    },
    {
      "parameters": {
        "values": {
          "string": [
            {
              "name": "output_final_refinado",
              "value": "={{ $('Loop de Refinamento').last().json['4. Extrair Nota e Feedback'].json.creativeOutput }}"
            },
            {
              "name": "validacao_guardiao",
              "value": "={{ $('5. Agente Guardião (Validação Final)').json.choices[0].message.content }}"
            }
          ],
          "number": [
            {
              "name": "nota_final",
              "value": "={{ $('Loop de Refinamento').last().json['4. Extrair Nota e Feedback'].json.score }}"
            },
            {
              "name": "iteracoes_necessarias",
              "value": "={{ $items('Loop de Refinamento').length }}"
            }
          ]
        },
        "options": {}
      },
      "id": "df616cfb-3729-47ed-91ad-94578b770514",
      "name": "6. Resultado Final",
      "type": "n8n-nodes-base.set",
      "typeVersion": 1,
      "position": [
        780,
        640
      ]
    }
  ],
  "connections": {
    "Start": {
      "main": [
        [
          {
            "node": "1. Definir Tarefa Inicial",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "1. Definir Tarefa Inicial": {
      "main": [
        [
          {
            "node": "Loop de Refinamento",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Loop de Refinamento": {
      "main": [
        [
          {
            "node": "É a primeira iteração?",
            "type": "main",
            "index": 0
          }
        ]
      ],
      "onFinish": [
        [
          {
            "node": "5. Agente Guardião (Validação Final)",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "É a primeira iteração?": {
      "main": [
        [
          {
            "node": "2a. Agente Criativo (Inicial)",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "2b. Agente Criativo (Refinamento)",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "2b. Agente Criativo (Refinamento)": {
      "main": [
        [
          {
            "node": "Merge",
            "type": "main",
            "index": 1
          }
        ]
      ]
    },
    "2a. Agente Criativo (Inicial)": {
      "main": [
        [
          {
            "node": "Merge",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Merge": {
      "main": [
        [
          {
            "node": "3. Agente Crítico",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "3. Agente Crítico": {
      "main": [
        [
          {
            "node": "4. Extrair Nota e Feedback",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "4. Extrair Nota e Feedback": {
      "main": [
        [
          {
            "node": "Nota >= 8?",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Nota >= 8?": {
      "main": [
        [
          {
            "node": "Break Loop",
            "type": "main",
            "index": 0
          }
        ],
        []
      ]
    },
    "5. Agente Guardião (Validação Final)": {
      "main": [
        [
          {
            "node": "6. Resultado Final",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}`;
